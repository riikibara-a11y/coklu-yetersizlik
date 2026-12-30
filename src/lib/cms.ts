import { doc, getDoc, writeBatch } from "firebase/firestore/lite";
import {
  defaultSiteContent,
  mergeSiteContent,
  type SiteContent,
} from "@/data/site-content";
import { firebaseEnabled, getDb } from "./firebase";

export const CMS_LOCAL_CACHE_KEY = "cy-cms-content-v2";
export const CMS_SESSION_PW_KEY = "cy-cms-admin-pw";
export const DEFAULT_ADMIN_SHA256 = "c1e7aff5f2111d208e530892038cad998bf982a523dc9411b6d5d5fc5f542933";

export type CmsRemoteStatus = "checking" | "online" | "rules-needed" | "offline";

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function readCachedContent(): SiteContent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CMS_LOCAL_CACHE_KEY);
    if (!raw) return null;
    return mergeSiteContent(defaultSiteContent, JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeCachedContent(content: SiteContent) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CMS_LOCAL_CACHE_KEY, JSON.stringify(content));
  } catch {
    /* depolama dolu veya kapalı */
  }
}

export function clearCachedContent() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CMS_LOCAL_CACHE_KEY);
  } catch {
    /* boş */
  }
}

export async function fetchRemoteSiteContent(): Promise<{
  content: SiteContent | null;
  updatedAt: number | null;
  status: CmsRemoteStatus;
}> {
  if (!firebaseEnabled) {
    return { content: null, updatedAt: null, status: "offline" };
  }
  const db = getDb();
  if (!db) return { content: null, updatedAt: null, status: "offline" };

  try {
    const snap = await getDoc(doc(db, "cms", "siteContent"));
    if (!snap.exists()) {
      return { content: null, updatedAt: null, status: "online" };
    }
    const data = snap.data();
    const parsed = typeof data.payload === "string" ? JSON.parse(data.payload) : data.payload;
    const merged = mergeSiteContent(defaultSiteContent, parsed);
    return {
      content: merged,
      updatedAt: typeof data.updatedAt === "number" ? data.updatedAt : null,
      status: "online",
    };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? "";
    if (code === "permission-denied") {
      return { content: null, updatedAt: null, status: "rules-needed" };
    }
    return { content: null, updatedAt: null, status: "offline" };
  }
}

export async function saveRemoteSiteContent(
  content: SiteContent,
  adminPassword: string,
): Promise<{ ok: boolean; status: CmsRemoteStatus; message: string; updatedAt: number }> {
  const now = Date.now();
  writeCachedContent(content);

  if (!firebaseEnabled) {
    return {
      ok: false,
      status: "offline",
      message: "Firebase yapılandırması kapalı; değişiklikler yalnızca bu tarayıcıya kaydedildi.",
      updatedAt: now,
    };
  }
  const db = getDb();
  if (!db) {
    return {
      ok: false,
      status: "offline",
      message: "Veritabanı bağlantısı kurulamadı; değişiklikler bu tarayıcıya kaydedildi.",
      updatedAt: now,
    };
  }

  try {
    // Mevcut nonce değerinden kesinlikle daha büyük bir sayı üret
    let nextNonce = now;
    try {
      const existing = await getDoc(doc(db, "cms", "siteContent"));
      if (existing.exists()) {
        const prevNonce = Number(existing.data().nonce ?? 0);
        if (prevNonce >= nextNonce) nextNonce = prevNonce + 1;
      }
    } catch {
      /* ilk kurulumda veya okuma engelliyken zaman damgası kullanılır */
    }

    const batch = writeBatch(db);
    batch.set(doc(db, "cms_auth", "verify"), {
      key: adminPassword,
      nonce: nextNonce,
    });
    batch.set(doc(db, "cms", "siteContent"), {
      payload: JSON.stringify(content),
      nonce: nextNonce,
      updatedAt: now,
    });
    await batch.commit();

    return {
      ok: true,
      status: "online",
      message: "Kaydedildi! Tüm ziyaretçilerde anında güncellendi.",
      updatedAt: now,
    };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? "";
    if (code === "permission-denied") {
      return {
        ok: false,
        status: "rules-needed",
        message:
          "Bu tarayıcıda anında güncellendi! Tüm ziyaretçilerde yayınlanması için Firebase güvenlik kuralını güncellemeniz veya yönetici şifresini kontrol etmeniz gerekiyor.",
        updatedAt: now,
      };
    }
    return {
      ok: false,
      status: "offline",
      message: "Bağlantı hatası oluştu; değişiklikler bu tarayıcıya kaydedildi.",
      updatedAt: now,
    };
  }
}

export function buildFirestoreRulesText(adminSha256Hex: string): string {
  return `rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function validAdminKey(pw) {
      return pw is string
        && pw.size() >= 4
        && pw.size() <= 128
        && hashing.sha256(pw.toUtf8()).toHexString().lower()
           == '${adminSha256Hex.toLowerCase()}';
    }

    match /cms_auth/verify {
      allow read: if false;
      allow write: if request.resource.data.keys().hasOnly(['key', 'nonce'])
        && request.resource.data.nonce is int
        && validAdminKey(request.resource.data.key);
    }

    match /cms/siteContent {
      allow read: if true;
      allow write: if request.resource.data.keys().hasOnly(['payload', 'nonce', 'updatedAt'])
        && request.resource.data.payload is string
        && request.resource.data.payload.size() < 900000
        && request.resource.data.nonce is int
        && (resource == null || request.resource.data.nonce > resource.data.nonce)
        && getAfter(/databases/$(database)/documents/cms_auth/verify).data.nonce == request.resource.data.nonce
        && validAdminKey(getAfter(/databases/$(database)/documents/cms_auth/verify).data.key);
    }

    match /leaderboards/{game}/scores/{id} {
      function validGame() {
        return game in ['engeli-kir', 'mit-avcisi', 'okul-kosusu', 'destek-yilani'];
      }

      allow read: if validGame();

      allow create: if validGame()
        && request.resource.data.keys().hasOnly(['name', 'score', 'date', 'note', 'createdAt'])
        && request.resource.data.name is string
        && request.resource.data.name.size() >= 1
        && request.resource.data.name.size() <= 18
        && request.resource.data.score is int
        && request.resource.data.score > 0
        && request.resource.data.score < 1000000
        && request.resource.data.date is int
        && (!('note' in request.resource.data)
            || (request.resource.data.note is string && request.resource.data.note.size() <= 24))
        && request.resource.data.createdAt == request.time;

      allow update, delete: if false;
    }
  }
}`;
}
