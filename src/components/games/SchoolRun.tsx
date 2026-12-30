"use client";
/* eslint-disable react-hooks/immutability -- oyun durumu ref'lerde tutulur ve her karede değiştirilir */

import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/ContentProvider";
import { sorular, type Soru } from "@/data/oyunlar/kosu-sorulari";
import { sfx } from "@/lib/sfx";
import { ScorePanel } from "./Leaderboard";
import { BigButton, burst, C, FONT, GameFrame, rr, Screen, stepParticles, useBest, useCanvas, useIsTouch, useKeys, useLoop, useSwipe, type Particle } from "./engine";

/* ---------------- Sabitler ---------------- */
const W = 800;
const H = 500;
const HORIZON = 168;
const GROUND = 462;
const F = 7;
const LANE = 175;
const UNIT = 100;
const ZFAR = 70;
const TARGET = 150_000;
/* Yakın kırpma düzlemi: araçlar kameranın yanından geçip ekranın altından tamamen çıkana kadar çizilir */
const ZNEAR = -4.5;
const getQuestionGoal = () => Math.min(15, Math.max(1, sorular.length));
const GRAVITY = 27;
/* Soru ekranındaki altınla alınan araçlar */
const TOOLS = {
  kalkan: { ad: "Kalkan", fiyat: 15, aciklama: "10 sn boyunca bir çarpışmayı engeller" },
  hiz: { ad: "2× hız", fiyat: 20, aciklama: "30 sn iki kat hızlı koş; engeller seni durduramaz" },
  atla: { ad: "Sonraki soruya ışınlan", fiyat: 25, aciklama: "Yolu atla, sıradaki soru hemen gelsin" },
} as const;
const TURBO_SEC = 30;
/** 2× hız bittiği anda başlayan koruma (sn): süre boyunca engeller dağılır, ilk çarpışmada bitmez */
const TURBO_GUARD = 3;

/* Zorluk: koşu başlangıç hızından tavan hıza yumuşakça yaklaşır (eskiden doğrusal artıp 42'ye çıkıyordu) */
type Diff = "kolay" | "orta" | "zor";
/* engel: zorluk ölçeğindeki (RATE_STEPS) engel/sn değerinin çarpanı */
const DIFF: Record<Diff, { ad: string; v0: number; vmax: number; engel: number; aciklama: string }> = {
  kolay: { ad: "Kolay", v0: 12, vmax: 22, engel: 0.8, aciklama: "Yavaş, daha az engel" },
  orta: { ad: "Orta", v0: 14, vmax: 28, engel: 1, aciklama: "Dengeli hız ve engel" },
  zor: { ad: "Zor", v0: 16, vmax: 35, engel: 1.2, aciklama: "Hızlı, daha çok engel" },
};
/** Bu kadar yol koşulunca (≈42.000 puan) başlangıç ile tavan arasındaki farkın %63'ü kapanır */
const RAMP = 7000;
const ADMIN_KEY = "kosu-yonetici";
/** Yönetici şifresinin SHA-256 özeti; şifrenin kendisi depoda yok (yerelde yonetici-sifresi.txt) */
const ADMIN_HASH = "5f961d077b912ecbdddd60a4f313a4f24ab0686ac87dc5d278572f3f7cba78b5";
async function isAdminPassword(pw: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw.trim()));
  const hex = Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  return hex === ADMIN_HASH;
}
/** Sonraki soru kartına kalan süre (sn) */
const nextQTimer = (base: number, spread: number) => base + rnd() * spread;
const JUMP_V = 10.2;

type Kind = "car" | "bus" | "barrier" | "boxes" | "bar" | "coin" | "card";
type Obj = { kind: Kind; lane: number; z: number; len: number; y: number; color: string; dead?: boolean };
type Phase = "intro" | "play" | "paused" | "question" | "over" | "win";
type Answer = { soru: Soru; secilen: number };

/* solid: üstüne çıkılabilen araç · low: üstünden atla · high: yalnızca altından kayılır (üstü levhayla kapalı) */
const KIND: Record<Kind, { len: number; type: "solid" | "low" | "high" | "coin" | "card"; h: number }> = {
  car: { len: 2.3, type: "solid", h: 0.78 },
  bus: { len: 6.5, type: "solid", h: 1.3 },
  barrier: { len: 0.3, type: "low", h: 0.5 },
  boxes: { len: 0.75, type: "low", h: 0.62 },
  bar: { len: 0.3, type: "high", h: 2.6 },
  coin: { len: 0.4, type: "coin", h: 0.3 },
  card: { len: 0.6, type: "card", h: 0.5 },
};
const CAR_COLORS = ["#e0566a", "#6d84e3", "#8b74d6", "#2b8a6c", "#f0a35e"];

/* Oyun döngüsü ve olay işleyicileri için rastgele sayı. React derleyicisinin saflık denetimi, döngü
   geri çağrısını render sanabiliyor; rastgelelik yalnızca kare ve tıklama anında kullanılıyor. */
function rnd() {
  return Math.random();
}

/** Zorluk ölçeği: ekrandaki puana (yol + altın + doğru cevap bonusu) göre saniyede gelen ortalama
 *  engel sayısı; aradaki puanlarda doğrusal geçiş */
const RATE_STEPS: [score: number, perSec: number][] = [
  [0, 1.2],
  [10_000, 1.5],
  [20_000, 1.8],
  [40_000, 2.5],
  [60_000, 2.9],
  [100_000, 3.3],
  [150_000, 3.8],
];
const obstacleRate = (score: number) => {
  const sc = Math.min(score, TARGET);
  const i = Math.max(1, RATE_STEPS.findIndex(([p]) => p >= sc));
  const [p0, r0] = RATE_STEPS[i - 1];
  const [p1, r1] = RATE_STEPS[i];
  return r0 + ((r1 - r0) * (sc - p0)) / (p1 - p0);
};
/** Sıra dizilimi (3 şeritli duvar, otobüs payı) için 0→1 yoğunluk */
const density = (score: number) => Math.min(1, score / TARGET) ** 0.7;
/** Bir sıradaki ortalama engel: 3'lü %15d, tekli %(65−40d), kalanı 2'li */
const rowMean = (d: number) => 2 + 0.15 * d - (0.65 - 0.4 * d);
/** Hedef engel/sn tutsun diye iki sıra arasındaki süre (sn); en az 0,45 sn */
const rowGapSec = (score: number, diff: Diff) =>
  Math.max(0.45, rowMean(density(score)) / (obstacleRate(score) * DIFF[diff].engel));

/** Her koşuda soruların sırası karışır (Fisher–Yates): kaybedip yeniden başlayan farklı sorular görür */
function shuffledOrder() {
  const order = sorular.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
/** Koşunun n. sorusu (1'den başlar) */
const nthQuestion = (order: number[], n: number) => sorular[order[(n - 1) % order.length]];

const baseSpeed = (dist: number, diff: Diff) => {
  const d = DIFF[diff];
  return d.v0 + (d.vmax - d.v0) * (1 - Math.exp(-dist / RAMP));
};

/** Sıradaki soru kartına kalan yol: kart yoldaysa onun uzaklığı, değilse kartın çıkacağı yerin tahmini */
function distToNextQ(s: { objs: Obj[]; qTimer: number; dist: number; nextRow: number; diff: Diff }) {
  const card = s.objs.filter((o) => o.kind === "card" && !o.dead).sort((a, b) => a.z - b.z)[0];
  if (card) return Math.max(0, card.z);
  // Kart, soru sayacı bitince gelen ilk engel sırasıyla ZFAR + 4 ileride doğar
  let d = 0;
  for (let t = Math.max(0, s.qTimer); t > 0; t -= 0.05) d += baseSpeed(s.dist + d, s.diff) * 0.05;
  return d + Math.max(0, s.nextRow) + ZFAR + 4;
}

function proj(x: number, z: number) {
  const s = F / (F + Math.max(z, -F + 0.5));
  return { x: W / 2 + x * LANE * s, y: HORIZON + (GROUND - HORIZON) * s, s };
}

export function SchoolRun() {
  useSiteContent();
  const QUESTIONS = getQuestionGoal();
  const { ref, ctx } = useCanvas(W, H);
  const frame = useRef<HTMLDivElement>(null);
  const touch = useIsTouch();
  const [phase, setPhase] = useState<Phase>("intro");
  const [best, submitBest] = useBest("okul-kosusu");
  const [q, setQ] = useState<{ soru: Soru; secilen: number | null; no: number; coins: number; shield?: boolean; turbo?: boolean } | null>(null);
  const [result, setResult] = useState({ score: 0, answers: [] as Answer[], asked: 0, skipped: 0, cheated: false });
  const [diff, setDiff] = useState<Diff>("orta");
  const [admin, setAdmin] = useState(false);
  const [adminLogin, setAdminLogin] = useState(false);

  const g = useRef({
    objs: [] as Obj[],
    lane: 0,
    laneX: 0,
    jy: 0,
    vy: 0,
    ground: 0,
    slide: 0,
    dist: 0,
    bonus: 0,
    coins: 0,
    turbo: 0,
    guard: 0,
    diff: "orta" as Diff,
    // Yönetici paneli: ölümsüzlük ve hız çarpanı koşular arasında korunur; kullanılırsa skor kaydedilmez
    god: false,
    speedMul: 1,
    cheated: false,
    nextRow: 10,
    qTimer: 18,
    spawnedQ: 0,
    askedQ: 0,
    qOrder: sorular.map((_, i) => i),
    skipped: 0,
    shield: 0,
    invuln: 0,
    answers: [] as Answer[],
    particles: [] as Particle[],
    shake: 0,
    t: 0,
    flash: 0,
    halt: false,
  });

  const score = () => Math.floor(g.current.dist * 6 + g.current.bonus);
  // Koşu zamanla zorluğa göre hızlanır; "2× hız" aracı bunu ikiye katlar
  const speed = () => baseSpeed(g.current.dist, g.current.diff) * (g.current.turbo > 0 ? 2 : 1) * g.current.speedMul;

  const reset = () => {
    Object.assign(g.current, {
      objs: [],
      lane: 0,
      laneX: 0,
      jy: 0,
      vy: 0,
      ground: 0,
      slide: 0,
      dist: 0,
      bonus: 0,
      coins: 0,
      turbo: 0,
      guard: 0,
      diff,
      cheated: g.current.god || g.current.speedMul !== 1,
      nextRow: 12,
      qTimer: nextQTimer(15, 5),
      spawnedQ: 0,
      askedQ: 0,
      qOrder: shuffledOrder(),
      skipped: 0,
      shield: 0,
      invuln: 0,
      answers: [],
      particles: [],
      shake: 0,
      halt: false,
    });
    setPhase("play");
  };

  // Yönetici paneli yalnızca şifreyle açılır: adrese ?yonetici eklenince şifre kutusu çıkar, doğru şifre
  // bu tarayıcıda hatırlanır ve her açılışta yeniden doğrulanır; ?yonetici=0 çıkış yapar
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("yonetici") === "0") localStorage.removeItem(ADMIN_KEY);
    const saved = localStorage.getItem(ADMIN_KEY);
    const wantsLogin = p.has("yonetici") && p.get("yonetici") !== "0";
    if (!saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- adres ve tarayıcı deposu yalnızca tarayıcıda okunabilir
      setAdminLogin(wantsLogin);
      return;
    }
    isAdminPassword(saved).then((ok) => {
      if (!ok) localStorage.removeItem(ADMIN_KEY);
      setAdmin(ok);
      setAdminLogin(!ok && wantsLogin);
    });
  }, []);

  /* ---------------- Kontroller ---------------- */
  const act = (a: "left" | "right" | "up" | "down") => {
    const s = g.current;
    if (a === "left" && s.lane > -1) {
      s.lane -= 1;
      sfx.slide();
    }
    if (a === "right" && s.lane < 1) {
      s.lane += 1;
      sfx.slide();
    }
    if (a === "up" && s.jy <= s.ground + 0.02) {
      s.vy = JUMP_V;
      s.slide = 0;
      sfx.jump();
    }
    if (a === "down") {
      if (s.jy > s.ground + 0.05) s.vy = -16;
      s.slide = 0.7;
      sfx.slide();
    }
  };

  const answer = (i: number) => {
    if (!q || q.secilen !== null) return;
    const s = g.current;
    const ok = i === q.soru.dogru;
    s.answers.push({ soru: q.soru, secilen: i });
    if (ok) {
      sfx.correct();
      s.bonus += 1500;
      s.shield = 6;
    } else {
      sfx.wrong();
    }
    setQ({ ...q, secilen: i });
  };

  const resume = () => {
    g.current.invuln = 1.2;
    g.current.halt = false;
    setQ(null);
    setPhase("play");
  };

  /* Altınla araç satın alma (yalnızca soru ekranında) */
  const buy = (tool: keyof typeof TOOLS) => {
    const s = g.current;
    if (!q || s.coins < TOOLS[tool].fiyat) return;
    if (tool === "kalkan") {
      if (q.shield) return;
      s.coins -= TOOLS.kalkan.fiyat;
      s.shield = Math.max(s.shield, 10);
      sfx.power();
      setQ({ ...q, coins: s.coins, shield: true });
    } else if (tool === "hiz") {
      if (q.turbo) return;
      s.coins -= TOOLS.hiz.fiyat;
      s.turbo = TURBO_SEC;
      sfx.power();
      setQ({ ...q, coins: s.coins, turbo: true });
    } else {
      // Soru cevaplandıktan sonra: sıradaki sorunun bulunduğu yere ışınlan. Aradaki yol kat edilmiş
      // sayılır (puan da artar) ve sıradaki soru beklemeden gelir.
      if (q.secilen === null || s.askedQ >= QUESTIONS) return;
      const cardOnRoad = s.objs.some((o) => o.kind === "card" && !o.dead);
      s.coins -= TOOLS.atla.fiyat;
      s.skipped += 1;
      s.dist += distToNextQ(s);
      s.objs = [];
      s.nextRow = 12;
      sfx.levelUp();
      if (score() >= TARGET) {
        // Hedefe ulaşıldı: koşuya dönünce oyun kazanılır
        resume();
        return;
      }
      s.askedQ += 1;
      if (!cardOnRoad) s.spawnedQ += 1;
      s.qTimer = nextQTimer(25, 10);
      setQ({ soru: nthQuestion(s.qOrder, s.askedQ), secilen: null, no: s.askedQ, coins: s.coins });
    }
  };

  useKeys((k) => {
    if (phase === "play") {
      if (k === "arrowleft" || k === "a") act("left");
      if (k === "arrowright" || k === "d") act("right");
      if (k === "arrowup" || k === "w" || k === " ") act("up");
      if (k === "arrowdown" || k === "s") act("down");
    }
    if (phase === "question") {
      if (q && q.secilen === null && ["1", "2", "3", "4"].includes(k)) answer(Number(k) - 1);
      else if (q && q.secilen !== null && (k === " " || k === "enter")) resume();
    }
    if ((k === "p" || k === "escape") && (phase === "play" || phase === "paused")) setPhase((p) => (p === "play" ? "paused" : "play"));
  });
  useSwipe(frame, (d) => phase === "play" && act(d));

  /* ---------------- Dünya üretimi ---------------- */
  const spawnRow = () => {
    const s = g.current;
    const d = density(score());
    const lanes = [-1, 0, 1].sort(() => rnd() - 0.5);
    const roll = rnd();
    // 3 şeritli duvar en fazla %15, tek engelli sıra en az %40
    const count = roll < 0.15 * d ? 3 : roll < 0.65 - 0.25 * d ? 1 : 2;
    const pick = (): Kind => {
      const r = rnd();
      if (r < 0.12 + 0.08 * d) return "bus";
      if (r < 0.42) return "car";
      if (r < 0.62) return "barrier";
      if (r < 0.78) return "boxes";
      return "bar";
    };
    const row: Obj[] = [];
    for (let i = 0; i < count; i++) {
      let kind = pick();
      // Üç şerit doluysa en az biri kolay aşılabilir olmalı
      if (count === 3 && i === 2 && row.every((o) => KIND[o.kind].type === "solid")) kind = rnd() < 0.5 ? "barrier" : "bar";
      row.push({ kind, lane: lanes[i], z: ZFAR, len: KIND[kind].len, y: 0, color: CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)] });
    }
    s.objs.push(...row);
    // Otobüsün üstüne altın dizisi (üstünde koşmayı ödüllendirir)
    for (const o of row)
      if (o.kind === "bus" && rnd() < 0.6) for (let i = 0; i < 4; i++) s.objs.push({ kind: "coin", lane: o.lane, z: o.z + 1.2 + i * 1.4, len: KIND.coin.len, y: o.y + KIND.bus.h, color: "" });
    const freeLanes = [-1, 0, 1].filter((l) => !row.some((o) => o.lane === l));
    if (freeLanes.length && rnd() < 0.65) {
      const l = freeLanes[Math.floor(rnd() * freeLanes.length)];
      for (let i = 0; i < 5; i++) s.objs.push({ kind: "coin", lane: l, z: ZFAR + 1 + i * 1.5, len: KIND.coin.len, y: 0, color: "" });
    }
    // Soru kartı: 30–60 sn'de bir, engellerin arasında
    if (s.qTimer <= 0 && s.spawnedQ < QUESTIONS) {
      const options = [-1, 0, 1].filter((l) => !row.some((o) => o.lane === l && KIND[o.kind].type === "solid"));
      const l = options[Math.floor(rnd() * options.length)] ?? 0;
      s.objs.push({ kind: "card", lane: l, z: ZFAR + 4, len: KIND.card.len, y: 0, color: "" });
      s.spawnedQ += 1;
      // Sorular arası 25–35 sn: 15 sorunun hepsi hedef puana ulaşmadan gelir
      s.qTimer = 25 + rnd() * 10;
    }
  };

  const crash = () => {
    const s = g.current;
    s.halt = true;
    sfx.crash();
    s.shake = 0.5;
    s.flash = 0.4;
    const sc = score();
    if (!s.cheated) submitBest(sc);
    setResult({ score: sc, answers: [...s.answers], asked: s.askedQ, skipped: s.skipped, cheated: s.cheated });
    setPhase("over");
  };

  const shieldBreak = (o: Obj) => {
    const s = g.current;
    o.dead = true;
    s.shield = 0;
    s.invuln = 0.6;
    sfx.boom();
    const p = proj(o.lane, Math.max(0, o.z));
    burst(s.particles, p.x, p.y - 50, C.mint, 24, 260);
    s.shake = 0.25;
  };

  /* ---------------- Döngü ---------------- */
  useLoop((dt, t) => {
    const s = g.current;
    const c = ctx.current;
    if (!c) return;
    s.t = t;
    const live = phase === "play" && !s.halt;

    if (live) {
      const v = speed();
      s.dist += v * dt;
      s.qTimer -= dt;
      s.shield = Math.max(0, s.shield - dt);
      s.guard = Math.max(0, s.guard - dt);
      if (s.turbo > 0 && s.turbo - dt <= 0) s.guard = TURBO_GUARD;
      s.turbo = Math.max(0, s.turbo - dt);
      s.invuln = Math.max(0, s.invuln - dt);
      s.slide = Math.max(0, s.slide - dt);
      s.laneX += (s.lane - s.laneX) * Math.min(1, dt * 14);

      // Nesneleri ilerlet
      for (const o of s.objs) o.z -= v * dt;

      // Zemin: oyuncunun altında bir araç varsa ve üstündeyse, onun tavanı
      let ground = 0;
      for (const o of s.objs) {
        if (o.dead || KIND[o.kind].type !== "solid") continue;
        if (Math.abs(s.laneX - o.lane) > 0.42) continue;
        if (o.z < 0.3 && o.z + o.len > -0.3 && s.jy >= KIND[o.kind].h - 0.3) ground = Math.max(ground, KIND[o.kind].h);
      }
      s.ground = ground;
      // Yerçekimi
      s.vy -= GRAVITY * dt;
      s.jy += s.vy * dt;
      // Yükselirken tavana yapıştırma; yalnızca düşerken zemine otur
      if (s.jy <= ground && s.vy <= 0) {
        s.jy = ground;
        s.vy = 0;
      }

      s.nextRow -= v * dt;
      if (s.nextRow <= 0) {
        spawnRow();
        // Aralık hıza göre ölçeklenir: koşu hızlandıkça sıralar seyrekleşir, tepki süresi korunur
        // Ortalama aralık hedefi tutar: ±1,5 birimlik rastgelelik ortalamayı değiştirmez
        s.nextRow = Math.max(8, v * rowGapSec(score(), s.diff) - 1.5) + rnd() * 3;
      }

      for (const o of s.objs) {
        if (o.dead) continue;
        const k = KIND[o.kind];
        // Bu karede kat edilen yolu da hesaba kat (düşük FPS'te içinden geçmesin)
        const overlap = o.z < 0.35 && o.z + o.len + v * dt > -0.35;
        const sameLane = Math.abs(s.laneX - o.lane) < 0.45;
        if (!overlap || !sameLane) continue;
        if (k.type === "coin") {
          if (Math.abs(s.jy - o.y) > 0.9) continue;
          o.dead = true;
          s.coins += 1;
          s.bonus += 50;
          sfx.coin();
          const p = proj(o.lane, 0);
          burst(s.particles, p.x, p.y - 40 - o.y * UNIT * p.s, C.butter, 8, 120);
          continue;
        }
        if (k.type === "card") {
          o.dead = true;
          s.askedQ += 1;
          sfx.power();
          const soru = nthQuestion(s.qOrder, s.askedQ);
          setQ({ soru, secilen: null, no: s.askedQ, coins: s.coins });
          setPhase("question");
          s.halt = true;
          break;
        }
        if (s.invuln > 0 || s.god) continue;
        let hit = false;
        if (k.type === "solid") hit = s.jy < k.h - 0.3;
        else if (k.type === "low") hit = s.jy < k.h - 0.08;
        // Kayan direk: kiriş ile üstündeki levha zıplama yüksekliğinden (≈1,9) uzun; yalnızca kayarak geçilir
        else if (k.type === "high") hit = s.slide <= 0;
        if (!hit) continue;
        // 2× hızdayken ve hız bittikten sonraki korumada engeller dağılır, kalkan harcanmaz
        if (s.turbo > 0 || s.guard > 0) {
          o.dead = true;
          const p = proj(o.lane, Math.max(0, o.z));
          burst(s.particles, p.x, p.y - 50, C.butter, 18, 240);
          s.shake = 0.12;
          continue;
        }
        if (s.shield > 0) {
          shieldBreak(o);
          continue;
        }
        crash();
        break;
      }
      s.objs = s.objs.filter((o) => o.z + o.len > ZNEAR - 0.1 && !(o.dead && o.kind !== "card" && o.z < -1));

      if (!s.halt && score() >= TARGET) {
        s.halt = true;
        sfx.levelUp();
        if (!s.cheated) submitBest(score());
        setResult({ score: score(), answers: [...s.answers], asked: s.askedQ, skipped: s.skipped, cheated: s.cheated });
        setPhase("win");
      }
    }

    draw(c, s, dt, score(), speed());
  }, true);

  const correct = result.answers.filter((a) => a.secilen === a.soru.dogru).length;
  const pad = "grid h-14 place-items-center rounded-2xl bg-white/15 text-2xl text-white ring-1 ring-white/25 active:bg-white/35";
  const press = (a: "left" | "right" | "up" | "down") => (e: React.PointerEvent) => {
    e.preventDefault();
    if (phase === "play") act(a);
  };

  return (
    <div className="space-y-3" ref={frame}>
      <GameFrame
        aspect={`${W}/${H}`}
        canPause={phase === "play" || phase === "paused"}
        paused={phase === "paused"}
        onPause={() => setPhase((p) => (p === "play" ? "paused" : "play"))}
        controls={
          touch
            ? (full) =>
                full ? (
                  // Tam ekranda: sol başparmak şerit, sağ başparmak zıpla/kay
                  <>
                    {phase === "play" && (
                      <div className="absolute bottom-4 left-4 flex gap-2" style={{ touchAction: "none" }} data-no-click-sound>
                        <button type="button" className={`${pad} w-16 bg-navy-950/40`} onPointerDown={press("left")} aria-label="Sola">◀</button>
                        <button type="button" className={`${pad} w-16 bg-navy-950/40`} onPointerDown={press("right")} aria-label="Sağa">▶</button>
                      </div>
                    )}
                    {phase === "play" && (
                      <div className="absolute bottom-4 right-4 flex flex-col gap-2" style={{ touchAction: "none" }} data-no-click-sound>
                        <button type="button" className={`${pad} w-16 bg-navy-950/40`} onPointerDown={press("up")} aria-label="Zıpla">▲</button>
                        <button type="button" className={`${pad} w-16 bg-navy-950/40`} onPointerDown={press("down")} aria-label="Kay">▼</button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-4 gap-2 rounded-3xl bg-navy-900 p-3" style={{ touchAction: "none" }} data-no-click-sound>
                    <button type="button" className={pad} onPointerDown={press("left")} aria-label="Sola">◀</button>
                    <button type="button" className={pad} onPointerDown={press("up")} aria-label="Zıpla">▲</button>
                    <button type="button" className={pad} onPointerDown={press("down")} aria-label="Kay">▼</button>
                    <button type="button" className={pad} onPointerDown={press("right")} aria-label="Sağa">▶</button>
                  </div>
                )
            : undefined
        }
      >
        <canvas ref={ref} className="absolute inset-0 size-full touch-none" />
        {phase === "intro" && (
          <Screen>
            <p className="text-sm font-semibold text-blue-300">Hedef: 150.000 puan · 15 soru · koşu gittikçe hızlanır</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Okul Koşusu</h2>
            <p className="max-w-lg text-blue-100/90">
              Okul yolundaki engellerden kaç: arabaların ve servislerin üstüne zıpla, bariyer ve kutuların üstünden atla, oklu levhalı kapıların altından kay (üstünden atlanamaz).
              Yolda beliren <b>?</b> kartını topla: oyun durur ve bir soru gelir.
            </p>
            <div className="grid max-w-lg gap-2 text-left text-sm sm:grid-cols-2">
              <p className="rounded-xl bg-success/30 px-3 py-2">
                Doğru cevap: <b>+1.500 puan ve kalkan</b>
              </p>
              <p className="rounded-xl bg-accent/30 px-3 py-2">
                Yanlış cevap: <b>puan yok</b>, soru da tekrar gelmez. Topladığın ★ altınlarla soru ekranında araç alabilirsin
              </p>
            </div>
            <p className="text-sm text-blue-100/70">{touch ? "Kaydır ya da alttaki tuşları kullan" : "← → şerit · ↑ / boşluk zıpla · ↓ kay"}</p>
            <div className="w-full max-w-lg">
              <p className="mb-2 text-sm text-blue-100/80">Zorluk seç</p>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Zorluk">
                {(Object.keys(DIFF) as Diff[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={diff === d}
                    onClick={() => setDiff(d)}
                    className={`rounded-xl px-3 py-2 text-left ring-1 transition-colors ${diff === d ? "bg-white text-navy-900 ring-white" : "bg-white/5 text-white ring-white/20 hover:bg-white/10"}`}
                  >
                    <span className="block font-semibold">{DIFF[d].ad}</span>
                    <span className={`block text-xs ${diff === d ? "text-navy-700" : "text-blue-100/70"}`}>{DIFF[d].aciklama}</span>
                  </button>
                ))}
              </div>
            </div>
            <BigButton onClick={reset}>Koşmaya başla</BigButton>
            {best > 0 && <p className="text-sm text-blue-100/70">Rekor: {best.toLocaleString("tr-TR")}</p>}
          </Screen>
        )}
        {phase === "paused" && (
          <Screen>
            <h2 className="text-3xl font-semibold">Duraklatıldı</h2>
            <BigButton onClick={() => setPhase("play")}>Devam et</BigButton>
          </Screen>
        )}
        {phase === "question" && q && (
          <Screen>
            <p className="text-sm font-semibold text-lavender">
              Soru {q.no} / {QUESTIONS}
            </p>
            <h2 className="max-w-2xl text-lg font-semibold sm:text-2xl">{q.soru.soru}</h2>
            <div className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
              {q.soru.siklar.map((sk, i) => {
                const chosen = q.secilen === i;
                const isRight = i === q.soru.dogru;
                const done = q.secilen !== null;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={done}
                    onClick={() => answer(i)}
                    className={`rounded-2xl px-4 py-2.5 text-left text-sm font-semibold ring-1 transition sm:text-base ${
                      done && isRight ? "bg-success text-white ring-success" : done && chosen ? "bg-accent text-white ring-accent" : "bg-white/10 ring-white/25 hover:bg-white/20"
                    }`}
                  >
                    <span className="mr-2 text-white/60">{"ABCD"[i] ?? i + 1})</span>
                    {sk}
                  </button>
                );
              })}
            </div>
            {/* Altın dükkânı */}
            <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-2 text-left">
              <span className="mr-1 text-sm font-semibold text-butter">★ {q.coins}</span>
              {(Object.keys(TOOLS) as (keyof typeof TOOLS)[]).map((k) => {
                const tool = TOOLS[k];
                const used = k === "kalkan" ? !!q.shield : k === "hiz" ? !!q.turbo : false;
                const noNext = k === "atla" && q.no >= QUESTIONS;
                const waiting = k === "atla" && q.secilen === null;
                const closed = used || noNext || waiting || q.coins < tool.fiyat;
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={closed}
                    onClick={() => buy(k)}
                    title={tool.aciklama}
                    className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 transition enabled:hover:bg-white/20 disabled:opacity-40 sm:text-sm"
                  >
                    {tool.ad} <span className="text-butter">★{tool.fiyat}</span>
                    <span className="block text-[11px] font-normal text-blue-100/70">
                      {used ? "Alındı" : noNext ? "Son soru bu" : waiting ? "Önce soruyu cevapla" : tool.aciklama}
                    </span>
                  </button>
                );
              })}
            </div>
            {q.secilen !== null && (
              <>
                <p className="max-w-xl text-blue-100/90">
                  <b className={q.secilen === q.soru.dogru ? "text-mint" : "text-peach"}>
                    {q.secilen === q.soru.dogru ? "Doğru! +1.500 ve kalkan." : "Yanlış. Bu sorudan puan alamadın."}
                  </b>{" "}
                  {q.soru.aciklama}
                </p>
                <BigButton onClick={resume}>Koşuya dön</BigButton>
              </>
            )}
          </Screen>
        )}
        {(phase === "over" || phase === "win") && (
          <Screen>
            <h2 className="text-3xl font-semibold">{phase === "win" ? "150.000! Okula vardın" : "Çarptın!"}</h2>
            <p className="text-lg">
              Puan: <b>{result.score.toLocaleString("tr-TR")}</b> · Rekor: <b>{Math.max(best, result.cheated ? 0 : result.score).toLocaleString("tr-TR")}</b>
            </p>
            <p className="text-blue-100/80">
              Sorular: {correct} doğru · {result.answers.length - correct} yanlış{result.skipped > 0 ? ` · ${result.skipped} kez ışınlandın` : ""} · toplam {QUESTIONS}
            </p>
            {result.answers.length > 0 && (
              <ul className="grid max-w-2xl gap-1.5 text-left text-sm sm:grid-cols-2">
                {result.answers.map((a, i) => {
                  const ok = a.secilen === a.soru.dogru;
                  return (
                    <li key={i} className={`rounded-xl px-3 py-2 ${ok ? "bg-success/30" : "bg-accent/30"}`}>
                      <b>{ok ? "✓" : "✗"}</b> {a.soru.soru}
                      {!ok && (
                        <span className="block text-blue-100/85">
                          Senin cevabın: {a.soru.siklar[a.secilen]} · <b className="text-mint">Doğrusu: {a.soru.siklar[a.soru.dogru]}</b>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
            <ScorePanel
              game="okul-kosusu"
              score={result.score}
              note={DIFF[diff].ad}
              blocked={result.cheated ? "Yönetici araçları kullanıldığı için bu koşu skor tablosuna yazılmaz." : undefined}
            />
            <BigButton onClick={reset}>Tekrar koş</BigButton>
          </Screen>
        )}
      </GameFrame>
      {adminLogin && !admin && (
        <AdminLogin
          onLogin={(pw) => {
            localStorage.setItem(ADMIN_KEY, pw.trim());
            setAdmin(true);
            setAdminLogin(false);
          }}
          onCancel={() => setAdminLogin(false)}
        />
      )}
      {admin && (
        <AdminPanel
          g={g}
          phase={phase}
          score={score}
          speed={speed}
          onClose={() => {
            localStorage.removeItem(ADMIN_KEY);
            setAdmin(false);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Yönetici paneli: oyunu hızlıca denemek için                          */
/* ------------------------------------------------------------------ */
function AdminLogin({ onLogin, onCancel }: { onLogin: (pw: string) => void; onCancel: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = await isAdminPassword(pw);
    setBusy(false);
    if (ok) onLogin(pw);
    else setError(true);
  };
  return (
    <form
      onSubmit={submit}
      data-no-swipe
      aria-label="Yönetici girişi"
      className="flex flex-wrap items-center gap-2 rounded-3xl bg-navy-900 p-4 text-white ring-1 ring-navy-800"
    >
      <label htmlFor="admin-pw" className="font-semibold">
        Yönetici şifresi
      </label>
      <input
        id="admin-pw"
        type="password"
        autoComplete="current-password"
        value={pw}
        onChange={(e) => {
          setPw(e.target.value);
          setError(false);
        }}
        className="min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-1.5 text-white ring-1 ring-white/20 outline-none focus:ring-mint"
      />
      <button type="submit" disabled={busy || !pw} className="rounded-lg bg-mint px-3 py-1.5 text-sm font-semibold text-navy-900 disabled:opacity-40">
        Gir
      </button>
      <button type="button" onClick={onCancel} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/20">
        Vazgeç
      </button>
      {error && <p className="w-full text-sm text-accent" role="alert">Şifre yanlış.</p>}
    </form>
  );
}

type AdminState = {
  dist: number;
  bonus: number;
  coins: number;
  turbo: number;
  shield: number;
  god: boolean;
  speedMul: number;
  cheated: boolean;
  lane: number;
  objs: Obj[];
  spawnedQ: number;
  askedQ: number;
  qTimer: number;
  diff: Diff;
};

function AdminPanel({
  g,
  phase,
  score,
  speed,
  onClose,
}: {
  g: React.RefObject<AdminState>;
  phase: Phase;
  score: () => number;
  speed: () => number;
  onClose: () => void;
}) {
  const [, tick] = useState(0);
  // Canlı göstergeler için panel saniyede dört kez yenilenir
  useEffect(() => {
    const id = window.setInterval(() => tick((n) => n + 1), 250);
    return () => window.clearInterval(id);
  }, []);

  const s = g.current;
  const cheat = (fn: (s: AdminState) => void) => () => {
    fn(g.current);
    g.current.cheated = true;
    tick((n) => n + 1);
  };
  const addScore = (n: number) => cheat((s) => (s.dist += n / 6));
  const playing = phase === "play";
  const base = "rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 transition disabled:opacity-40";
  const btn = `${base} bg-white/10 ring-white/20 enabled:hover:bg-white/20`;
  const toggle = (active: boolean) => (active ? `${base} bg-mint text-navy-900 ring-mint` : btn);

  return (
    <section aria-label="Yönetici paneli" data-no-swipe className="rounded-3xl bg-navy-900 p-4 text-white ring-1 ring-navy-800 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          Yönetici paneli <span className="text-sm font-normal text-blue-100/70">· yalnızca deneme içindir, kullanılırsa skor kaydedilmez</span>
        </p>
        <button type="button" onClick={onClose} className={btn}>
          Paneli kapat
        </button>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Puan", score().toLocaleString("tr-TR")],
          ["Engel/sn", (obstacleRate(score()) * DIFF[s.diff].engel).toFixed(1)],
          ["Hız", speed().toFixed(1)],
          ["Soru", `${s.askedQ} / ${getQuestionGoal()}`],
          ["Sonraki soru", s.spawnedQ > s.askedQ ? "yolda" : `${Math.max(0, s.qTimer).toFixed(0)} sn`],
          ["Altın", `★ ${s.coins}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-white/5 px-3 py-2">
            <dt className="text-xs text-blue-100/70">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={btn} onClick={addScore(10_000)}>+10.000 puan</button>
        <button type="button" className={btn} onClick={addScore(50_000)}>+50.000 puan</button>
        <button type="button" className={btn} onClick={cheat((s) => (s.dist = Math.max(s.dist, (TARGET - 3000 - s.bonus) / 6)))}>
          Hedefin 3.000 gerisine git
        </button>
        <button type="button" className={btn} onClick={cheat((s) => (s.coins += 100))}>+100 altın</button>
        <button
          type="button"
          className={btn}
          disabled={!playing || s.askedQ >= getQuestionGoal() || s.spawnedQ > s.askedQ}
          onClick={cheat((s) => {
            s.objs.push({ kind: "card", lane: s.lane, z: 6, len: KIND.card.len, y: 0, color: "" });
            s.spawnedQ += 1;
          })}
        >
          Soru kartını hemen getir
        </button>
        <button type="button" className={btn} onClick={cheat((s) => (s.turbo = TURBO_SEC))}>2× hız (30 sn)</button>
        <button type="button" className={btn} onClick={cheat((s) => (s.shield = 10))}>Kalkan (10 sn)</button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={s.god} className={toggle(s.god)} onClick={cheat((s) => (s.god = !s.god))}>
          Ölümsüzlük {s.god ? "açık" : "kapalı"}
        </button>
        <span className="ml-2 text-sm text-blue-100/80">Hız çarpanı:</span>
        {[0.5, 1, 1.5, 2].map((m) => (
          <button key={m} type="button" aria-pressed={s.speedMul === m} className={toggle(s.speedMul === m)} onClick={cheat((s) => (s.speedMul = m))}>
            ×{String(m).replace(".", ",")}
          </button>
        ))}
      </div>
    </section>
  );
}

/* ================================================================== */
/* Çizim                                                               */
/* ================================================================== */
type S = {
  objs: Obj[];
  laneX: number;
  jy: number;
  slide: number;
  dist: number;
  coins: number;
  shield: number;
  turbo: number;
  guard: number;
  invuln: number;
  askedQ: number;
  particles: Particle[];
  shake: number;
  t: number;
  flash: number;
};

/* Skora göre gökyüzü: gün → gün batımı (50.000) → gece (100.000) */
const SKY = {
  day: ["#7d90e8", "#c3b4ef", "#f6c4a8"],
  dusk: ["#4b4f9e", "#e0789a", "#f8b26a"],
  night: ["#0f1430", "#232a4d", "#4b3f7a"],
};
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: string, b: string, t: number) => {
  const x = parseInt(a.slice(1), 16);
  const y = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((x >> sh) & 255) * (1 - t) + ((y >> sh) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
};

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** Perspektifte bir kutu: yan yüz, üst yüz, arka (bize dönük) yüz. Köşe noktalarını döndürür. */
function box3d(c: CanvasRenderingContext2D, cx: number, z0: number, z1: number, hw: number, y0: number, y1: number, color: string) {
  const zN = Math.max(z0, ZNEAR);
  const zF = Math.max(z1, ZNEAR + 0.05);
  const pt = (x: number, z: number, y: number) => {
    const p = proj(x, z);
    return { x: p.x, y: p.y - y * UNIT * p.s };
  };
  const nbl = pt(cx - hw, zN, y0),
    nbr = pt(cx + hw, zN, y0),
    ntl = pt(cx - hw, zN, y1),
    ntr = pt(cx + hw, zN, y1);
  const fbl = pt(cx - hw, zF, y0),
    fbr = pt(cx + hw, zF, y0),
    ftl = pt(cx - hw, zF, y1),
    ftr = pt(cx + hw, zF, y1);
  const quad = (a: { x: number; y: number }, b: { x: number; y: number }, d: { x: number; y: number }, e: { x: number; y: number }, fill: string) => {
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.lineTo(d.x, d.y);
    c.lineTo(e.x, e.y);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  // Görünen yan yüz: kutu sağdaysa sol yüzü, soldaysa sağ yüzü görürüz
  if (cx - hw > 0.02) quad(nbl, ntl, ftl, fbl, shade(color, -0.2));
  else if (cx + hw < -0.02) quad(nbr, ntr, ftr, fbr, shade(color, -0.2));
  // Üst yüz (bakış yukarıdan olduğu için her zaman görünür)
  quad(ntl, ntr, ftr, ftl, shade(color, 0.12));
  // Arka yüz
  quad(nbl, nbr, ntr, ntl, color);
  return { nbl, nbr, ntl, ntr, fbl, fbr, ftl, ftr, s: proj(cx, zN).s };
}

function draw(c: CanvasRenderingContext2D, s: S, dt: number, sc: number, v: number) {
  c.save();
  if (s.shake > 0) {
    s.shake -= dt;
    c.translate((rnd() - 0.5) * 24 * s.shake, (rnd() - 0.5) * 24 * s.shake);
  }

  // Gökyüzü: 50.000 puanda gün batımına, 100.000 puanda geceye yumuşakça geçer
  const dusk = smooth(48_000, 52_000, sc);
  const night = smooth(98_000, 102_000, sc);
  const tone = (i: number) => mix(mix(SKY.day[i], SKY.dusk[i], dusk), SKY.night[i], night);
  const sky = c.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, tone(0));
  sky.addColorStop(0.55, tone(1));
  sky.addColorStop(1, tone(2));
  c.fillStyle = sky;
  c.fillRect(-20, -20, W + 40, HORIZON + 20);
  // Yıldızlar (gece)
  if (night > 0) {
    c.fillStyle = `rgba(255,255,255,${0.85 * night})`;
    for (let i = 0; i < 46; i++) {
      const x = (i * 173.3) % W;
      const y = 8 + ((i * 97.7) % (HORIZON - 40));
      const tw = 0.6 + 0.4 * Math.sin(s.t * 2 + i);
      c.fillRect(x, y, 1.6 * tw + 0.4, 1.6 * tw + 0.4);
    }
  }
  // Güneş sağ üstte; gün batımında ufka iner ve turuncuya döner, gece aya dönüşür
  const sunX = W - 190 - dusk * 20 + night * 20;
  const sunY = 90 + dusk * 30 - night * 30;
  const sunCol = mix(mix("#fff0be", "#ffb36b", dusk), "#f4f1ea", night);
  const glow = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 90);
  glow.addColorStop(0, `rgba(255,236,180,${0.45 * (1 - night) + 0.12 * night})`);
  glow.addColorStop(1, "rgba(255,236,180,0)");
  c.fillStyle = glow;
  c.fillRect(sunX - 90, sunY - 90, 180, 180);
  c.fillStyle = sunCol;
  c.beginPath();
  c.arc(sunX, sunY, 30, 0, Math.PI * 2);
  c.fill();
  if (night > 0) {
    // Hilal: ayın bulunduğu yükseklikteki gökyüzü rengiyle kısmen örtülen ay
    c.fillStyle = mix(tone(0), tone(1), Math.min(1, sunY / (HORIZON * 0.55)));
    c.globalAlpha = night;
    c.beginPath();
    c.arc(sunX + 13, sunY - 8, 27, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }
  c.fillStyle = `rgba(255,255,255,${0.7 - 0.5 * night})`;
  for (let i = 0; i < 4; i++) {
    const x = ((((i * 260 - s.dist * 0.6) % (W + 200)) + W + 200) % (W + 200)) - 100;
    const y = 30 + (i % 2) * 34;
    c.beginPath();
    c.ellipse(x, y, 46, 14, 0, 0, Math.PI * 2);
    c.ellipse(x + 26, y - 8, 26, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
  // Uzak şehir (paralaks); gece pencereleri yanar
  for (let i = 0; i < 18; i++) {
    const bw = 40 + ((i * 37) % 30);
    const bh = 30 + ((i * 53) % 50);
    const x = ((((i * 70 - s.dist * 1.2) % (W + 140)) + W + 140) % (W + 140)) - 70;
    c.fillStyle = `rgba(${Math.round(52 - 22 * night)},${Math.round(61 - 25 * night)},${Math.round(104 - 30 * night)},${0.35 + 0.15 * dusk + 0.35 * night})`;
    c.fillRect(x, HORIZON - bh, bw, bh);
    if (night > 0) {
      c.fillStyle = `rgba(255,217,138,${0.8 * night})`;
      for (let wy = HORIZON - bh + 6; wy < HORIZON - 6; wy += 10)
        for (let wx = x + 5; wx < x + bw - 6; wx += 9) if ((wx * 7 + wy * 3 + i) % 5 < 2) c.fillRect(wx, wy, 3, 4);
    }
  }
  // Uzak orman şeridi (yolun iki yanında)
  for (const side of [-1, 1]) {
    c.fillStyle = "#4f9c80";
    c.beginPath();
    c.moveTo(W / 2 + side * 40, HORIZON);
    for (let i = 0; i <= 24; i++) {
      const x = W / 2 + side * (40 + i * 16);
      const h = 10 + ((i * 7 + Math.floor(s.dist * 0.3)) % 5) * 3;
      c.lineTo(x, HORIZON - h);
      c.lineTo(x + side * 8, HORIZON - h + 6);
    }
    c.lineTo(W / 2 + side * 440, HORIZON);
    c.fill();
  }
  drawSchool(c, s.t);

  // Çimen
  const grass = c.createLinearGradient(0, HORIZON, 0, H);
  grass.addColorStop(0, "#8fcdb2");
  grass.addColorStop(1, "#5fae8e");
  c.fillStyle = grass;
  c.fillRect(-20, HORIZON, W + 40, H - HORIZON + 20);
  // Çimen dokusu: kayan çizgiler
  c.fillStyle = "rgba(255,255,255,0.06)";
  const gOff = s.dist % 4;
  for (let z = -gOff; z < ZFAR; z += 4) {
    const p1 = proj(-12, z);
    const p2 = proj(12, z + 1.6);
    c.fillRect(-20, p2.y, W + 40, Math.max(1, p1.y - p2.y));
  }

  // Yol
  const a = proj(-1.75, ZFAR);
  const b = proj(1.75, ZFAR);
  const cc = proj(1.75, -1.6);
  const d = proj(-1.75, -1.6);
  const road = c.createLinearGradient(0, HORIZON, 0, H);
  road.addColorStop(0, "#5b6290");
  road.addColorStop(1, "#3a4166");
  c.fillStyle = road;
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  c.lineTo(cc.x, cc.y);
  c.lineTo(d.x, d.y);
  c.fill();
  for (const side of [-1, 1]) {
    const p1 = proj(side * 1.75, ZFAR);
    const p2 = proj(side * 2.05, ZFAR);
    const p3 = proj(side * 2.05, -1.6);
    const p4 = proj(side * 1.75, -1.6);
    c.fillStyle = "#e4e9fc";
    c.beginPath();
    c.moveTo(p1.x, p1.y);
    c.lineTo(p2.x, p2.y);
    c.lineTo(p3.x, p3.y);
    c.lineTo(p4.x, p4.y);
    c.fill();
  }
  c.fillStyle = "rgba(255,255,255,0.75)";
  const off = s.dist % 5;
  for (let z = -off; z < ZFAR; z += 5) {
    for (const lx of [-0.5, 0.5]) {
      const q1 = proj(lx - 0.03, z + 2);
      const q2 = proj(lx + 0.03, z + 2);
      const q3 = proj(lx + 0.03, Math.max(z, -1.5));
      const q4 = proj(lx - 0.03, Math.max(z, -1.5));
      c.beginPath();
      c.moveTo(q1.x, q1.y);
      c.lineTo(q2.x, q2.y);
      c.lineTo(q3.x, q3.y);
      c.lineTo(q4.x, q4.y);
      c.fill();
    }
  }

  // Yol kenarı ormanı: çalılar, çam ve yapraklı ağaçlar (uzaktan yakına)
  const decos: { x: number; z: number; kind: number; seed: number }[] = [];
  const STEP = 5;
  const decoOff = s.dist % STEP;
  for (let z = ZFAR - decoOff; z > -2; z -= STEP) {
    const idx = Math.round((z + s.dist) / STEP);
    for (const side of [-1, 1]) {
      decos.push({ x: side * 2.35, z: z + 1.5, kind: 0, seed: idx * 3 + side });
      decos.push({ x: side * (2.9 + ((idx * 13) % 5) * 0.08), z, kind: (idx + (side > 0 ? 1 : 0)) % 3 === 0 ? 2 : 1, seed: idx * 7 + side });
      decos.push({ x: side * (3.8 + ((idx * 7) % 4) * 0.15), z: z + 2.5, kind: idx % 2 === 0 ? 1 : 2, seed: idx * 11 + side });
      decos.push({ x: side * (5 + ((idx * 5) % 3) * 0.3), z: z + 1, kind: 1, seed: idx * 17 + side });
    }
  }
  decos.sort((p, q) => q.z - p.z);
  for (const dc of decos) drawTree(c, dc.x, dc.z, dc.kind, dc.seed);

  // Akşam ve gece zemini karart (engeller ve oyuncu okunaklı kalsın diye onlardan önce)
  if (dusk > 0 || night > 0) {
    c.fillStyle = `rgba(${night > 0 ? "14,18,48" : "120,60,60"},${0.1 * dusk * (1 - night) + 0.32 * night})`;
    c.fillRect(-20, HORIZON, W + 40, H - HORIZON + 20);
  }

  // Nesneler (uzaktan yakına)
  const sorted = [...s.objs].filter((o) => !o.dead && o.z <= ZFAR).sort((p, q) => q.z - p.z);
  for (const o of sorted) drawObj(c, o, s.t);

  drawPlayer(c, s);
  stepParticles(c, s.particles, dt);

  if (v > 26) {
    c.strokeStyle = `rgba(255,255,255,${Math.min(0.25, (v - 26) / 40)})`;
    c.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const y = HORIZON + 40 + ((i * 47 + s.t * 900) % (H - HORIZON));
      const x = i % 2 ? 30 + ((i * 13) % 60) : W - 30 - ((i * 13) % 60);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (i % 2 ? -30 : 30), y + 30);
      c.stroke();
    }
  }

  // Üst bilgi
  rr(c, 14, 12, 250, 62, 16);
  c.fillStyle = "rgba(22,27,51,0.55)";
  c.fill();
  c.fillStyle = C.white;
  c.font = FONT(24);
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText(sc.toLocaleString("tr-TR"), 28, 34);
  c.font = FONT(12, 400);
  c.fillStyle = "rgba(255,255,255,0.75)";
  c.fillText("Hedef 150.000", 160, 34);
  rr(c, 28, 52, 222, 8, 4);
  c.fillStyle = "rgba(255,255,255,0.18)";
  c.fill();
  rr(c, 28, 52, Math.max(8, 222 * Math.min(1, sc / TARGET)), 8, 4);
  c.fillStyle = C.mint;
  c.fill();
  rr(c, W / 2 - 80, 12, 160, 34, 17);
  c.fillStyle = "rgba(22,27,51,0.55)";
  c.fill();
  c.fillStyle = C.white;
  c.font = FONT(15);
  c.textAlign = "center";
  c.fillText(`? ${s.askedQ}/${getQuestionGoal()}   ★ ${s.coins}`, W / 2, 30);
  const status = [
    s.turbo > 0 ? `2× hız ${Math.ceil(s.turbo)} sn` : "",
    s.guard > 0 ? `Koruma ${Math.ceil(s.guard)} sn` : "",
    s.shield > 0 ? `Kalkan ${Math.ceil(s.shield)} sn` : "",
  ]
    .filter(Boolean)
    .join("   ·   ");
  if (status) {
    c.fillStyle = s.turbo > 0 ? C.butter : C.mint;
    c.font = FONT(14);
    c.fillText(status, W / 2, 60);
  }
  if (s.flash > 0) {
    s.flash -= dt;
    c.fillStyle = `rgba(224,86,106,${s.flash})`;
    c.fillRect(-20, -20, W + 40, H + 40);
  }
  c.restore();
}

/* Okul binası: kule, saat, bayrak, pencereler, merdiven */
function drawSchool(c: CanvasRenderingContext2D, t: number) {
  const cx = W / 2;
  const base = HORIZON;
  // Kanatlar
  c.fillStyle = "#f2c2a4";
  c.fillRect(cx - 78, base - 40, 156, 40);
  c.fillStyle = "#c86a62";
  c.fillRect(cx - 82, base - 44, 164, 6);
  // Orta blok + alınlık
  c.fillStyle = "#f7d2b8";
  c.fillRect(cx - 32, base - 56, 64, 56);
  c.fillStyle = "#e0566a";
  c.beginPath();
  c.moveTo(cx - 38, base - 56);
  c.lineTo(cx, base - 76);
  c.lineTo(cx + 38, base - 56);
  c.fill();
  // Kule ve saat
  c.fillStyle = "#f7d2b8";
  c.fillRect(cx - 10, base - 96, 20, 24);
  c.fillStyle = "#c86a62";
  c.beginPath();
  c.moveTo(cx - 13, base - 96);
  c.lineTo(cx, base - 110);
  c.lineTo(cx + 13, base - 96);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(cx, base - 84, 6, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = C.navy;
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(cx, base - 84);
  c.lineTo(cx, base - 88);
  c.moveTo(cx, base - 84);
  c.lineTo(cx + 3, base - 84);
  c.stroke();
  // Bayrak (dalgalanır)
  c.strokeStyle = "#6b7280";
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(cx + 60, base - 40);
  c.lineTo(cx + 60, base - 90);
  c.stroke();
  c.fillStyle = "#e0303f";
  c.beginPath();
  c.moveTo(cx + 60, base - 90);
  for (let i = 0; i <= 6; i++) c.lineTo(cx + 60 + i * 3.5, base - 90 + Math.sin(t * 6 + i) * 1.5);
  for (let i = 6; i >= 0; i--) c.lineTo(cx + 60 + i * 3.5, base - 78 + Math.sin(t * 6 + i) * 1.5);
  c.fill();
  // Pencereler
  c.fillStyle = "#cfe3ff";
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 4; i++) {
      c.fillRect(cx - 72 + i * 11, base - 34 + r * 14, 7, 8);
      c.fillRect(cx + 36 + i * 11, base - 34 + r * 14, 7, 8);
    }
  for (let i = 0; i < 3; i++) c.fillRect(cx - 24 + i * 18, base - 48, 10, 10);
  // Kapı ve merdiven
  c.fillStyle = C.navyMid;
  rr(c, cx - 9, base - 22, 18, 22, 4);
  c.fill();
  c.fillStyle = "#e9eefc";
  c.fillRect(cx - 18, base - 3, 36, 3);
  c.fillRect(cx - 14, base - 6, 28, 3);
}

function drawTree(c: CanvasRenderingContext2D, x: number, z: number, kind: number, seed: number) {
  if (z > ZFAR || z < -1.8) return;
  const p = proj(x, z);
  const s = p.s;
  const sz = 0.85 + ((Math.abs(seed) * 37) % 10) / 25;
  if (kind === 0) {
    // Çalı
    c.fillStyle = "#4a9a7c";
    c.beginPath();
    c.ellipse(p.x, p.y - 10 * s, 26 * s * sz, 14 * s * sz, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#62b393";
    c.beginPath();
    c.ellipse(p.x - 8 * s, p.y - 16 * s, 14 * s * sz, 9 * s * sz, 0, 0, Math.PI * 2);
    c.fill();
    if (seed % 3 === 0) {
      c.fillStyle = "#f6b89c";
      c.beginPath();
      c.arc(p.x + 10 * s, p.y - 16 * s, 3.5 * s, 0, Math.PI * 2);
      c.arc(p.x - 12 * s, p.y - 8 * s, 3.5 * s, 0, Math.PI * 2);
      c.fill();
    }
    return;
  }
  // Gölge
  c.fillStyle = "rgba(22,27,51,0.18)";
  c.beginPath();
  c.ellipse(p.x, p.y, 34 * s * sz, 8 * s, 0, 0, Math.PI * 2);
  c.fill();
  // Gövde
  c.fillStyle = "#7a5a48";
  c.fillRect(p.x - 6 * s, p.y - 50 * s * sz, 12 * s, 50 * s * sz);
  if (kind === 2) {
    // Çam: katmanlı üçgenler, bir yanı gölgeli
    for (let i = 0; i < 3; i++) {
      const top = p.y - (70 + i * 34) * s * sz;
      const half = (46 - i * 11) * s * sz;
      const hgt = 56 * s * sz;
      c.fillStyle = "#2f7f66";
      c.beginPath();
      c.moveTo(p.x, top - hgt * 0.55);
      c.lineTo(p.x + half, top + hgt * 0.45);
      c.lineTo(p.x - half, top + hgt * 0.45);
      c.fill();
      c.fillStyle = "#3f9a7c";
      c.beginPath();
      c.moveTo(p.x, top - hgt * 0.55);
      c.lineTo(p.x, top + hgt * 0.45);
      c.lineTo(p.x - half, top + hgt * 0.45);
      c.fill();
    }
  } else {
    // Yapraklı ağaç: üç kümeli taç ve ışık
    const cy = p.y - 86 * s * sz;
    const r = 34 * s * sz;
    c.fillStyle = "#3e9478";
    c.beginPath();
    c.arc(p.x - r * 0.6, cy + r * 0.25, r * 0.75, 0, Math.PI * 2);
    c.arc(p.x + r * 0.6, cy + r * 0.25, r * 0.75, 0, Math.PI * 2);
    c.arc(p.x, cy - r * 0.3, r * 0.9, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#58b08f";
    c.beginPath();
    c.arc(p.x - r * 0.35, cy - r * 0.45, r * 0.45, 0, Math.PI * 2);
    c.fill();
    if (seed % 4 === 1) {
      c.fillStyle = "#f4d985";
      c.beginPath();
      c.arc(p.x + r * 0.3, cy, 3 * s, 0, Math.PI * 2);
      c.arc(p.x - r * 0.5, cy + r * 0.3, 3 * s, 0, Math.PI * 2);
      c.fill();
    }
  }
}

function drawObj(c: CanvasRenderingContext2D, o: Obj, t: number) {
  // İnce engeller oyuncunun arkasına geçince çizilmez: kameraya çok yakınken dev ve bozuk görünüyorlardı
  if (KIND[o.kind].type !== "solid" && o.z + o.len < -0.4) return;
  const z = Math.max(o.z, ZNEAR);
  const p = proj(o.lane, z);
  const s = p.s;
  const w = LANE * 0.78 * s;
  c.save();
  // Gölge
  if (o.kind !== "coin" && o.kind !== "card") {
    c.fillStyle = "rgba(22,27,51,0.22)";
    c.beginPath();
    c.ellipse(p.x, p.y, w * 0.55, 7 * s, 0, 0, Math.PI * 2);
    c.fill();
  }

  if (o.kind === "car") {
    const body = box3d(c, o.lane, o.z, o.z + o.len, 0.37, 0.12, 0.48, o.color);
    // Kabin (camlı üst kısım)
    const cab = box3d(c, o.lane, o.z + 0.55, o.z + o.len - 0.45, 0.3, 0.48, 0.8, shade(o.color, 0.05));
    // Arka cam
    const gw = cab.ntr.x - cab.ntl.x;
    const gh = cab.nbl.y - cab.ntl.y;
    c.fillStyle = "rgba(35,42,77,0.8)";
    rr(c, cab.ntl.x + gw * 0.08, cab.ntl.y + gh * 0.15, gw * 0.84, gh * 0.7, 4 * s);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.3)";
    c.fillRect(cab.ntl.x + gw * 0.15, cab.ntl.y + gh * 0.22, gw * 0.1, gh * 0.5);
    // Stop lambaları, tampon, plaka
    const bw = body.nbr.x - body.nbl.x;
    const bh = body.nbl.y - body.ntl.y;
    c.fillStyle = C.red;
    rr(c, body.ntl.x + bw * 0.05, body.ntl.y + bh * 0.2, bw * 0.18, bh * 0.25, 3 * s);
    c.fill();
    rr(c, body.ntr.x - bw * 0.23, body.ntl.y + bh * 0.2, bw * 0.18, bh * 0.25, 3 * s);
    c.fill();
    c.fillStyle = "#f4f6ff";
    rr(c, body.ntl.x + bw * 0.38, body.ntl.y + bh * 0.45, bw * 0.24, bh * 0.22, 2 * s);
    c.fill();
    c.fillStyle = "rgba(22,27,51,0.45)";
    c.fillRect(body.nbl.x, body.nbl.y - bh * 0.18, bw, bh * 0.12);
    // Tekerlekler
    c.fillStyle = C.navyDeep;
    for (const ex of [body.nbl.x + bw * 0.06, body.nbr.x - bw * 0.06 - 18 * s]) {
      rr(c, ex, body.nbl.y - 2 * s, 18 * s, 14 * s, 4 * s);
      c.fill();
    }
  } else if (o.kind === "bus") {
    const color = "#f4c84f";
    const bb = box3d(c, o.lane, o.z, o.z + o.len, 0.4, 0.1, KIND.bus.h, color);
    // Yan pencereler (görünen yan yüzde)
    if (Math.abs(o.lane) > 0.01) {
      const sx = o.lane > 0 ? -0.4 : 0.4;
      for (let i = 0; i < 6; i++) {
        const za = Math.max(o.z + 0.6 + i * 0.95, ZNEAR + 0.05);
        const zb = Math.max(za + 0.65, ZNEAR + 0.1);
        if (zb <= za) continue;
        const q = (zz: number, yy: number) => {
          const pp = proj(o.lane + sx, zz);
          return { x: pp.x, y: pp.y - yy * UNIT * pp.s };
        };
        const a1 = q(za, 0.75),
          a2 = q(za, 1.12),
          b2 = q(zb, 1.12),
          b1 = q(zb, 0.75);
        c.fillStyle = "rgba(35,42,77,0.7)";
        c.beginPath();
        c.moveTo(a1.x, a1.y);
        c.lineTo(a2.x, a2.y);
        c.lineTo(b2.x, b2.y);
        c.lineTo(b1.x, b1.y);
        c.fill();
      }
    }
    // Tavan şeridi ve arka yüz detayları
    const bw = bb.nbr.x - bb.nbl.x;
    const bh = bb.nbl.y - bb.ntl.y;
    c.fillStyle = "rgba(35,42,77,0.8)";
    rr(c, bb.ntl.x + bw * 0.1, bb.ntl.y + bh * 0.1, bw * 0.8, bh * 0.36, 5 * s);
    c.fill();
    c.fillStyle = "#1f2547";
    c.fillRect(bb.nbl.x, bb.ntl.y + bh * 0.56, bw, bh * 0.06);
    c.fillStyle = C.red;
    rr(c, bb.ntl.x + bw * 0.05, bb.ntl.y + bh * 0.66, bw * 0.12, bh * 0.12, 3 * s);
    c.fill();
    rr(c, bb.ntr.x - bw * 0.17, bb.ntl.y + bh * 0.66, bw * 0.12, bh * 0.12, 3 * s);
    c.fill();
    c.fillStyle = C.navyDeep;
    for (const ex of [bb.nbl.x + bw * 0.06, bb.nbr.x - bw * 0.06 - 20 * s]) {
      rr(c, ex, bb.nbl.y - 2 * s, 20 * s, 14 * s, 4 * s);
      c.fill();
    }
  } else if (o.kind === "barrier") {
    // İki ayak ve kırmızı-beyaz şeritli kalas
    box3d(c, o.lane - 0.3, o.z, o.z + 0.12, 0.04, 0, 0.5, "#9aa3c7");
    box3d(c, o.lane + 0.3, o.z, o.z + 0.12, 0.04, 0, 0.5, "#9aa3c7");
    const pl = box3d(c, o.lane, o.z, o.z + 0.15, 0.38, 0.32, 0.5, "#ffffff");
    c.save();
    c.beginPath();
    c.rect(pl.ntl.x, pl.ntl.y, pl.ntr.x - pl.ntl.x, pl.nbl.y - pl.ntl.y);
    c.clip();
    c.fillStyle = C.coral;
    const ph = pl.nbl.y - pl.ntl.y;
    for (let i = -2; i < 12; i++) {
      const x0 = pl.ntl.x + i * 22 * s;
      c.beginPath();
      c.moveTo(x0, pl.ntl.y);
      c.lineTo(x0 + 11 * s, pl.ntl.y);
      c.lineTo(x0 - 7 * s, pl.ntl.y + ph);
      c.lineTo(x0 - 18 * s, pl.ntl.y + ph);
      c.fill();
    }
    c.restore();
  } else if (o.kind === "boxes") {
    // Üst üste kartonlar
    box3d(c, o.lane - 0.17, o.z, o.z + 0.34, 0.16, 0, 0.32, "#d9a77c");
    box3d(c, o.lane + 0.17, o.z, o.z + 0.34, 0.16, 0, 0.32, "#cf9a6c");
    const top = box3d(c, o.lane, o.z + 0.05, o.z + 0.35, 0.15, 0.32, 0.62, "#e0b38b");
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fillRect(top.ntl.x + (top.ntr.x - top.ntl.x) * 0.42, top.ntl.y, (top.ntr.x - top.ntl.x) * 0.16, top.nbl.y - top.ntl.y);
  } else if (o.kind === "bar") {
    // Kayılacak kapı: iki uzun dikme, şeritli alt kiriş ve üstte "eğil" levhası; zıplayarak aşılamaz
    box3d(c, o.lane - 0.42, o.z, o.z + 0.12, 0.04, 0, 2.6, "#7d86b3");
    box3d(c, o.lane + 0.42, o.z, o.z + 0.12, 0.04, 0, 2.6, "#7d86b3");
    const sign = box3d(c, o.lane, o.z + 0.02, o.z + 0.14, 0.4, 1.18, 2.5, "#e4e9fc");
    const sw = sign.ntr.x - sign.ntl.x;
    const sh = sign.nbl.y - sign.ntl.y;
    c.fillStyle = C.navy;
    c.fillRect(sign.ntl.x + sw * 0.06, sign.ntl.y + sh * 0.06, sw * 0.88, sh * 0.88);
    // Levhada aşağı ok: "eğil / kay"
    c.fillStyle = C.butter;
    const ax = (sign.ntl.x + sign.ntr.x) / 2;
    const ay = sign.ntl.y + sh * 0.2;
    c.beginPath();
    c.moveTo(ax - sw * 0.08, ay);
    c.lineTo(ax + sw * 0.08, ay);
    c.lineTo(ax + sw * 0.08, ay + sh * 0.32);
    c.lineTo(ax + sw * 0.22, ay + sh * 0.32);
    c.lineTo(ax, ay + sh * 0.62);
    c.lineTo(ax - sw * 0.22, ay + sh * 0.32);
    c.lineTo(ax - sw * 0.08, ay + sh * 0.32);
    c.closePath();
    c.fill();
    const beam = box3d(c, o.lane, o.z, o.z + 0.18, 0.46, 0.88, 1.18, C.butter);
    c.save();
    c.beginPath();
    c.rect(beam.ntl.x, beam.ntl.y, beam.ntr.x - beam.ntl.x, beam.nbl.y - beam.ntl.y);
    c.clip();
    c.fillStyle = C.navy;
    const bh = beam.nbl.y - beam.ntl.y;
    for (let i = -2; i < 14; i++) {
      const x0 = beam.ntl.x + i * 20 * s;
      c.beginPath();
      c.moveTo(x0, beam.ntl.y);
      c.lineTo(x0 + 10 * s, beam.ntl.y);
      c.lineTo(x0 - 6 * s, beam.ntl.y + bh);
      c.lineTo(x0 - 16 * s, beam.ntl.y + bh);
      c.fill();
    }
    c.restore();
  } else if (o.kind === "coin") {
    const r = 13 * s;
    const y = p.y - (38 + o.y * UNIT) * s + Math.sin(t * 6 + o.z) * 5 * s;
    const sx = Math.abs(Math.cos(t * 4 + o.z));
    c.save();
    c.translate(p.x, y);
    c.scale(0.35 + sx * 0.65, 1);
    c.shadowColor = C.butter;
    c.shadowBlur = 12;
    c.fillStyle = C.butter;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#e7b94e";
    c.font = FONT(Math.max(6, 15 * s));
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("★", 0, 1);
    c.restore();
  } else if (o.kind === "card") {
    const cw = 46 * s;
    const ch = 60 * s;
    const y = p.y - 70 * s + Math.sin(t * 4) * 6 * s;
    const sx = Math.cos(t * 2.5);
    c.save();
    c.translate(p.x, y);
    c.scale(Math.abs(sx) * 0.7 + 0.3, 1);
    c.shadowColor = C.lavender;
    c.shadowBlur = 28;
    rr(c, -cw / 2, -ch / 2, cw, ch, 9 * s);
    const cg = c.createLinearGradient(0, -ch / 2, 0, ch / 2);
    cg.addColorStop(0, "#efe9ff");
    cg.addColorStop(1, C.lavender);
    c.fillStyle = cg;
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = C.navy;
    c.font = FONT(Math.max(8, 36 * s));
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("?", 0, 2 * s);
    c.restore();
  }
  c.restore();
}

function drawPlayer(c: CanvasRenderingContext2D, s: S) {
  const p = proj(s.laneX, 0);
  const sc = p.s;
  const lift = s.jy * UNIT * sc;
  const run = Math.sin(s.t * 15);
  const sliding = s.slide > 0;
  const blink = s.invuln > 0 && Math.floor(s.t * 12) % 2 === 0;

  c.fillStyle = "rgba(22,27,51,0.28)";
  c.beginPath();
  c.ellipse(p.x, p.y, 30 * sc * (1 - Math.min(0.5, s.jy / 3)), 8 * sc, 0, 0, Math.PI * 2);
  c.fill();
  if (blink) return;

  c.save();
  c.translate(p.x, p.y - lift);
  c.scale(sc, sc);
  c.rotate((s.laneX - Math.round(s.laneX)) * -0.6);

  if (sliding) {
    rr(c, -26, -42, 52, 30, 14);
    c.fillStyle = C.blue;
    c.fill();
    rr(c, -22, -54, 44, 26, 10);
    c.fillStyle = C.coral;
    c.fill();
    c.fillStyle = "#3b2d2a";
    c.beginPath();
    c.arc(0, -60, 15, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = C.navy;
    rr(c, -24, -16, 48, 14, 7);
    c.fill();
  } else {
    c.strokeStyle = C.navy;
    c.lineWidth = 11;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-8, -40);
    c.lineTo(-8 + run * 9, -6 - Math.max(0, run) * 8);
    c.moveTo(8, -40);
    c.lineTo(8 - run * 9, -6 - Math.max(0, -run) * 8);
    c.stroke();
    c.fillStyle = C.white;
    c.beginPath();
    c.arc(-8 + run * 9, -4 - Math.max(0, run) * 8, 7, 0, Math.PI * 2);
    c.arc(8 - run * 9, -4 - Math.max(0, -run) * 8, 7, 0, Math.PI * 2);
    c.fill();
    rr(c, -20, -86, 40, 50, 14);
    c.fillStyle = C.blue;
    c.fill();
    c.strokeStyle = "#f2c7a5";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(-20, -78);
    c.lineTo(-27 - run * 6, -52);
    c.moveTo(20, -78);
    c.lineTo(27 + run * 6, -52);
    c.stroke();
    rr(c, -16, -84, 32, 38, 10);
    c.fillStyle = C.coral;
    c.fill();
    rr(c, -11, -66, 22, 12, 5);
    c.fillStyle = "#f7a99d";
    c.fill();
    c.fillStyle = "#f2c7a5";
    c.beginPath();
    c.arc(0, -100, 17, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#3b2d2a";
    c.beginPath();
    c.arc(0, -103, 17, Math.PI * 0.95, Math.PI * 2.05);
    c.fill();
    c.fillRect(-17, -104, 34, 10);
  }
  c.restore();

  if (s.shield > 0 || s.guard > 0) {
    c.save();
    // Hız sonrası koruma sarı, kalkan nane yeşili
    c.strokeStyle = s.guard > 0 ? `rgba(246,214,120,${0.6 + Math.sin(s.t * 8) * 0.3})` : `rgba(147,211,190,${0.6 + Math.sin(s.t * 8) * 0.3})`;
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(p.x, p.y - lift - 55 * sc, 46 * sc, 66 * sc, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
}
