import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore, setLogLevel, type Firestore } from "firebase/firestore/lite";

/*
 * Firebase web yapılandırması. Bu değerler gizli değildir (tarayıcıya zaten gider);
 * güvenliği firestore.rules sağlar. Firebase konsolu → Proje ayarları → "Web uygulaman"
 * bölümündeki değerleri buraya yapıştır. Boş kalırsa skorlar yalnızca bu cihazda saklanır.
 */
const firebaseConfig = {
  apiKey: "AIzaSyArEb-uAY2YLR09sEM4qairSuZ3eYewaxU",
  authDomain: "veri-9a03e.firebaseapp.com",
  projectId: "veri-9a03e",
  appId: "1:584314310629:web:14106fc7653747cdeba90c",
};

export const firebaseEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let db: Firestore | null = null;

export function getDb(): Firestore | null {
  if (!firebaseEnabled) return null;
  if (!db) {
    setLogLevel("silent");
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
  return db;
}
