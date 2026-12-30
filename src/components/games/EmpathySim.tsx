"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useSiteContent } from "@/components/ContentProvider";
import { engeller, genel, iletisimPanosu, ogrenciler, type OgrenciKodu } from "@/data/oyunlar/empati";
import { Check, Hand, Volume2, VolumeX } from "lucide-react";
import { announce, schoolAmbience, schoolBell, sfx, stopAnnouncement } from "@/lib/sfx";
import { VENUES } from "./empathyVenues";
import { BigButton, GameFrame, Joystick, Screen, useIsTouch, useKeys } from "./engine";

/* Haritalar ve mekân ayarları: ./empathyVenues.ts (her öğrencinin kendi mekânı var) */
const TILE = 2;
const WALL_CH = "#LW";
const SOLID_CH = "#LWBbchtpfPxvulk";
const cellOf = (map: string[], tx: number, ty: number) => (ty < 0 || ty >= map.length || tx < 0 || tx >= map[0].length ? "#" : map[ty][tx]);
const toTile = (v: number) => Math.floor(v / TILE);
const center = (t: number) => (t + 0.5) * TILE;
const findOf = (map: string[], ch: string) => {
  for (let y = 0; y < map.length; y++) {
    const x = map[y].indexOf(ch);
    if (x >= 0) return { x, y };
  }
  return null;
};
/* Başlangıçta en uzun boş koridora bakan yön (heading: 0 = güney, PI/2 = doğu) */
const openHeading = (map: string[], x: number, y: number) => {
  let best = Math.PI / 2;
  let len = -1;
  for (const [dx, dy, h] of [
    [1, 0, Math.PI / 2],
    [0, 1, 0],
    [-1, 0, -Math.PI / 2],
    [0, -1, Math.PI],
  ]) {
    let n = 0;
    while (!SOLID_CH.includes(cellOf(map, x + dx * (n + 1), y + dy * (n + 1))) && n < 30) n++;
    if (n > len) [len, best] = [n, h];
  }
  return best;
};
/* Küçük, tekrarlanabilir rastgele sayı (her açılışta aynı dekor) */
const rand = (a: number, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const WHEELCHAIR: OgrenciKodu[] = ["ali", "mert"];
const BARRIER_NAMES: Record<string, string> = {
  merdiven: "Merdiven",
  darKapi: "Dar kapı",
  gurultu: "Gürültülü yemekhane",
  kalabalik: "Kalabalık koridor",
  kaygi: "Kaygı krizi",
  anons: "Yalnızca sesli yapılan anons",
  gorevli: "Konuşarak cevap bekleyen görevli",
  karanlik: "Dokunsal işareti olmayan alanlar",
};

type Phase = "menu" | "brief" | "play" | "paused" | "aac" | "done";
type Npc = { mesh: THREE.Group; a: THREE.Vector2; b: THREE.Vector2; t: number; speed: number; still?: boolean; phase: number };

/* ------------------------------------------------------------------ */
/* Yardımcılar                                                         */
/* ------------------------------------------------------------------ */
function labelTexture(text: string, bg: string, fg: string, w = 256, h = 96, size = 44) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  c.fillStyle = fg;
  c.font = `700 ${size}px ${getComputedStyle(document.body).fontFamily}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function boardTexture() {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 384;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#fffdf6";
  c.fillRect(0, 0, 512, 384);
  c.strokeStyle = "#232a4d";
  c.lineWidth = 10;
  c.strokeRect(5, 5, 502, 374);
  // Basit resimli yönerge: çocuk → ok → nota
  c.fillStyle = "#6d84e3";
  c.beginPath();
  c.arc(110, 140, 34, 0, Math.PI * 2);
  c.fill();
  c.fillRect(80, 180, 60, 90);
  c.fillStyle = "#232a4d";
  c.beginPath();
  c.moveTo(180, 200);
  c.lineTo(300, 200);
  c.lineTo(300, 175);
  c.lineTo(345, 215);
  c.lineTo(300, 255);
  c.lineTo(300, 230);
  c.lineTo(180, 230);
  c.fill();
  c.fillStyle = "#e0566a";
  c.font = "700 150px serif";
  c.textAlign = "center";
  c.fillText("♪", 420, 260);
  c.fillStyle = "#232a4d";
  c.font = `700 46px ${getComputedStyle(document.body).fontFamily}`;
  c.fillText("MÜZİK", 256, 340);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function tactileTexture() {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#f4d985";
  c.fillRect(0, 0, 128, 128);
  c.fillStyle = "#e2bf5a";
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      c.beginPath();
      c.arc(16 + x * 32, 16 + y * 32, 8, 0, Math.PI * 2);
      c.fill();
    }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const HAIR = ["#3b2a20", "#1f1a17", "#7a4a26", "#c58f4e", "#2c2c3a"];
const SKIN = ["#f2c7a5", "#e0ae8a", "#c68e6a", "#f5d3b8", "#a8724f"];

/* Öğrenci modeli: gövde, kollar, bacaklar, ayakkabı, saç, gözler ve sırt çantası.
   Kollar ve bacaklar "armL/armR/legL/legR" adlarıyla yürürken sallanır.
   `girl` verilirse uzun saç çizilir: 0 açık uzun saç + taç, 1 at kuyruğu + toka, 2 iki örgü. */
function makePerson(color: string, wheelchair: boolean, seed = 0, girl?: number) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: SKIN[seed % SKIN.length], roughness: 0.75 });
  const cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const pants = new THREE.MeshStandardMaterial({ color: seed % 2 ? "#2f3a66" : "#3c4a7a", roughness: 0.8 });
  const dark = new THREE.MeshStandardMaterial({ color: "#232a4d", roughness: 0.6 });
  const shoe = new THREE.MeshStandardMaterial({ color: seed % 3 ? "#f7f7fb" : "#e0566a", roughness: 0.5 });
  const hair = new THREE.MeshStandardMaterial({ color: HAIR[seed % HAIR.length], roughness: 0.9 });
  const metal = new THREE.MeshStandardMaterial({ color: "#aab3d6", metalness: 0.55, roughness: 0.35 });
  const pivot = (name: string, x: number, y: number, z: number, mesh: THREE.Mesh, dy: number) => {
    const p = new THREE.Group();
    p.name = name;
    p.position.set(x, y, z);
    mesh.position.y = dy;
    p.add(mesh);
    g.add(p);
    return p;
  };
  let headY: number;
  let bodyZ = 0;
  if (wheelchair) {
    // Tekerlekli sandalye: oturak, sırtlık, kolçaklar, iki büyük teker (jant telli), iki küçük döner teker
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.52), dark);
    seat.position.set(0, 0.5, 0.05);
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.55, 0.05), dark);
    back.position.set(0, 0.8, 0.32);
    back.rotation.x = -0.12;
    g.add(back);
    for (const sx of [-0.3, 0.3]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.42), metal);
      arm.position.set(sx, 0.72, 0.08);
      g.add(arm);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6), metal);
      post.position.set(sx, 0.48, -0.15);
      g.add(post);
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 6), dark);
      handle.rotation.x = Math.PI / 2;
      handle.position.set(sx * 0.9, 1.07, 0.42);
      g.add(handle);
    }
    for (const sx of [-0.36, 0.36]) {
      const wheel = new THREE.Group();
      wheel.name = "wheel";
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 28), dark);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 6, 28), metal);
      wheel.add(tire, rim);
      for (let i = 0; i < 6; i++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.5, 0.008), metal);
        spoke.rotation.z = (i / 6) * Math.PI;
        wheel.add(spoke);
      }
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(sx, 0.32, 0.1);
      g.add(wheel);
    }
    for (const sx of [-0.24, 0.24]) {
      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), dark);
      caster.rotation.z = Math.PI / 2;
      caster.position.set(sx, 0.06, -0.3);
      g.add(caster);
    }
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.16), metal);
    foot.position.set(0, 0.14, -0.36);
    g.add(foot);
    const thighs = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.42), pants);
    thighs.position.set(0, 0.6, -0.1);
    g.add(thighs);
    const shins = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.12), pants);
    shins.position.set(0, 0.38, -0.32);
    g.add(shins);
    for (const sx of [-0.1, 0.1]) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.22), shoe);
      sh.position.set(sx, 0.2, -0.38);
      g.add(sh);
    }
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.36, 4, 12), cloth);
    body.position.set(0, 0.92, 0.12);
    g.add(body);
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.3, 4, 8), cloth);
      const p = pivot(sx < 0 ? "armL" : "armR", sx * 0.27, 1.06, 0.12, arm, -0.18);
      p.rotation.x = -0.5;
    }
    headY = 1.38;
    bodyZ = 0.12;
  } else {
    for (const sx of [-1, 1]) {
      const legGroup = new THREE.Group();
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.42, 4, 8), pants);
      leg.position.y = -0.27;
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.26), shoe);
      sh.position.set(0, -0.54, -0.05);
      legGroup.add(leg, sh);
      legGroup.name = sx < 0 ? "legL" : "legR";
      legGroup.position.set(sx * 0.11, 0.6, 0);
      g.add(legGroup);
    }
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.38, 4, 12), cloth);
    body.position.y = 0.92;
    g.add(body);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 16), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.2;
    g.add(collar);
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.36, 4, 8), cloth);
      const p = pivot(sx < 0 ? "armL" : "armR", sx * 0.29, 1.12, 0, arm, -0.22);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skin);
      hand.position.y = -0.46;
      p.add(hand);
    }
    // Sırt çantası ve askıları
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.16), new THREE.MeshStandardMaterial({ color: ["#e0566a", "#f4d985", "#93d3be", "#6d84e3"][seed % 4], roughness: 0.7 }));
    bag.position.set(0, 0.95, 0.27);
    g.add(bag);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.05), dark);
    pocket.position.set(0, 0.84, 0.37);
    g.add(pocket);
    for (const sx of [-0.12, 0.12]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 0.03), dark);
      strap.position.set(sx, 1.0, -0.2);
      g.add(strap);
    }
    headY = 1.45;
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 8), skin);
  neck.position.set(0, headY - 0.18, bodyZ);
  g.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 16), skin);
  head.position.set(0, headY, bodyZ);
  g.add(head);
  // Saç: başın üstünü ve arkasını saran yarım küre
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hair);
  hairCap.position.set(0, headY + 0.01, bodyZ + 0.015);
  hairCap.rotation.x = 0.35;
  g.add(hairCap);
  const hairPart = (geom: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0, m: THREE.Material = hair) => {
    const h = new THREE.Mesh(geom, m);
    h.position.set(x, headY + y, bodyZ + z);
    h.rotation.set(rx, 0, rz);
    g.add(h);
    return h;
  };
  if (girl !== undefined) {
    const accent = new THREE.MeshStandardMaterial({ color: ["#e0566a", "#f4d985", "#c3b4ef", "#93d3be"][seed % 4], roughness: 0.5 });
    // Kâkül ve yanlarda kulakları örten perçemler (tüm kız saç modellerinde)
    hairPart(new THREE.BoxGeometry(0.3, 0.07, 0.07), 0, 0.12, -0.14, 0.35);
    for (const sx of [-1, 1]) hairPart(new THREE.CapsuleGeometry(0.05, 0.16, 4, 8), sx * 0.17, -0.06, 0.0, 0, sx * 0.08);
    const style = girl % 3;
    if (style === 0) {
      // Omuzlara inen açık uzun saç ve renkli taç
      const back = hairPart(new THREE.CapsuleGeometry(0.17, 0.26, 6, 12), 0, -0.2, 0.1, 0.12);
      back.scale.set(1.12, 1, 0.55);
      for (const sx of [-1, 1]) hairPart(new THREE.CapsuleGeometry(0.06, 0.3, 4, 8), sx * 0.16, -0.26, 0.04, 0.1, sx * 0.1);
      const band = hairPart(new THREE.TorusGeometry(0.2, 0.018, 6, 24, Math.PI), 0, 0.04, 0.0, 0, 0, accent);
      band.rotation.set(-0.35, Math.PI / 2, Math.PI / 2);
    } else if (style === 1) {
      // Yüksek at kuyruğu ve toka
      hairPart(new THREE.SphereGeometry(0.06, 10, 8), 0, 0.1, 0.19, 0, 0, accent);
      const tail = hairPart(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), 0, -0.1, 0.27, 0.35);
      tail.scale.set(1, 1, 0.8);
      const back = hairPart(new THREE.CapsuleGeometry(0.15, 0.08, 6, 12), 0, -0.07, 0.09, 0.2);
      back.scale.set(1.15, 1, 0.6);
    } else {
      // İki örgü: her biri küçük kürelerden, ucunda toka
      const back = hairPart(new THREE.CapsuleGeometry(0.16, 0.1, 6, 12), 0, -0.08, 0.1, 0.15);
      back.scale.set(1.15, 1, 0.55);
      for (const sx of [-1, 1]) {
        // Örgüler omuzların önüne düşer; önden ve arkadan görünür
        for (let i = 0; i < 6; i++) hairPart(new THREE.SphereGeometry(0.056 - i * 0.004, 8, 6), sx * (0.18 + Math.min(i, 2) * 0.012), -0.1 - i * 0.07, 0.04 - i * 0.03);
        hairPart(new THREE.SphereGeometry(0.038, 8, 6), sx * 0.2, -0.54, -0.15, 0, 0, accent);
      }
    }
  }
  // Yüz -z yönüne bakar (oyuncu ve NPC'ler +PI döndürülür)
  for (const sx of [-0.065, 0.065]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), dark);
    eye.position.set(sx, headY + 0.02, bodyZ - 0.175);
    g.add(eye);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), skin);
  nose.position.set(0, headY - 0.03, bodyZ - 0.19);
  g.add(nose);
  for (const sx of [-0.19, 0.19]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), skin);
    ear.position.set(sx, headY, bodyZ);
    g.add(ear);
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return g;
}

/* Yürüme animasyonu: kollar ve bacaklar zıt yönde sallanır; tekerlekler döner */
function animatePerson(p: THREE.Group, phase: number, amount: number, roll?: number) {
  const sw = Math.sin(phase) * 0.6 * amount;
  const push = -0.5 + Math.sin(phase) * 0.25 * amount;
  for (const c of p.children) {
    if (c.name === "legL") c.rotation.x = sw;
    else if (c.name === "legR") c.rotation.x = -sw;
    else if (c.name === "armL") c.rotation.x = roll === undefined ? -sw * 0.8 : push;
    else if (c.name === "armR") c.rotation.x = roll === undefined ? sw * 0.8 : push;
    else if (c.name === "wheel" && roll !== undefined) c.rotation.z = roll;
  }
}
/* Merdiven: 3 karelik T dizisinde batıdan doğuya çıkıp inen yükseklik */
function stairRun(map: string[], tx: number, ty: number) {
  const row = map[ty] ?? "";
  let a = tx;
  while (row[a - 1] === "T") a--;
  let b = tx;
  while (row[b + 1] === "T") b++;
  return { a, n: b - a + 1 };
}
function stairHeight(map: string[], x: number, z: number) {
  const tx = toTile(x);
  const ty = toTile(z);
  if (cellOf(map, tx, ty) !== "T") return 0;
  const { a, n } = stairRun(map, tx, ty);
  const u = x / TILE - a;
  return Math.max(0, Math.min(u, n - u, 1)) * 0.7;
}

/* ------------------------------------------------------------------ */
export function EmpathySim() {
  useSiteContent();
  const touch = useIsTouch();
  const [phase, setPhaseState] = useState<Phase>("menu");
  const [who, setWho] = useState<OgrenciKodu>("ali");
  const [runId, setRunId] = useState(0);
  const [hud, setHud] = useState({ time: 0, stress: 0, tactile: false, objective: "", msg: "", locked: false });
  const [result, setResult] = useState({ time: 0, met: [] as string[] });
  const [completed, setCompleted] = useState<Record<string, number>>({});
  const mount = useRef<HTMLDivElement>(null);
  const mini = useRef<HTMLCanvasElement>(null);
  const stick = useRef({ x: 0, y: 0, active: false });
  const phaseRef = useRef<Phase>("menu");
  const st = useRef({
    x: 0,
    z: 0,
    y: 0,
    heading: 0,
    time: 0,
    stress: 0,
    lock: 0,
    calm: 0,
    met: new Set<string>(),
    msg: "",
    msgT: 0,
    cool: {} as Record<string, number>,
    boardSeen: false,
    aacOk: false,
    tactile: false,
    vibT: 0,
    hudT: 0,
    started: false,
  });

  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- kayıtlı ilerleme yalnızca tarayıcıda okunabilir
      setCompleted(JSON.parse(localStorage.getItem("cy-empati") || "{}"));
    } catch {
      /* boş */
    }
  }, []);

  const keys = useKeys((k) => {
    if ((k === "p" || k === "escape") && (phaseRef.current === "play" || phaseRef.current === "paused")) setPhase(phaseRef.current === "play" ? "paused" : "play");
  });

  const say = (key: keyof typeof engeller, barrier?: string) => {
    const s = st.current;
    if ((s.cool[key] ?? 0) > s.time) return;
    s.cool[key] = s.time + 3.5;
    s.msg = engeller[key];
    s.msgT = 3;
    if (barrier) s.met.add(BARRIER_NAMES[barrier]);
  };

  const begin = (k: OgrenciKodu) => {
    setWho(k);
    setPhase("brief");
  };

  const startRun = () => {
    const s = st.current;
    const start = findOf(VENUES[who].map, "S") ?? { x: 1, y: 1 };
    Object.assign(s, {
      x: center(start.x),
      z: center(start.y),
      y: 0,
      heading: openHeading(VENUES[who].map, start.x, start.y), // en açık yöne bak
      time: 0,
      stress: 0,
      lock: 0,
      calm: 0,
      met: new Set<string>(),
      msg: "",
      msgT: 0,
      cool: {},
      boardSeen: false,
      aacOk: false,
      tactile: false,
      vibT: 0,
      hudT: 0,
      started: false,
    });
    setRunId((r) => r + 1);
    setPhase("play");
  };

  const finish = () => {
    const s = st.current;
    setResult({ time: s.time, met: [...s.met] });
    const next = { ...completed, [who]: Math.round(s.time) };
    setCompleted(next);
    try {
      localStorage.setItem("cy-empati", JSON.stringify(next));
    } catch {
      /* boş */
    }
    sfx.levelUp();
    setPhase("done");
  };

  const chooseAac = (dogru?: boolean) => {
    const s = st.current;
    if (dogru) {
      s.aacOk = true;
      s.msg = engeller.gorevliAnladi;
      s.msgT = 3;
      sfx.correct();
    } else {
      s.time += 8;
      s.msg = engeller.gorevliAnlamadi;
      s.msgT = 3;
      sfx.wrong();
      return;
    }
    setPhase("play");
  };

  /* ---------------- 3B sahne ve döngü ---------------- */
  useEffect(() => {
    if (runId === 0 || !mount.current) return;
    const host = mount.current;
    const prof = ogrenciler[who];
    const chair = WHEELCHAIR.includes(who);
    const dark = who === "zeynep";

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    if (who === "ali") renderer.domElement.style.filter = "blur(2.6px) saturate(0.85)";

    const V = VENUES[who];
    const MAP = V.map;
    const COLS = MAP[0].length;
    const ROWS = MAP.length;
    const cell = (tx: number, ty: number) => cellOf(MAP, tx, ty);
    const isWall = (ch: string) => WALL_CH.includes(ch);

    const scene = new THREE.Scene();
    const bg = dark ? "#05060c" : V.sky;
    scene.background = new THREE.Color(bg);
    scene.fog = dark ? new THREE.Fog(bg, 1.6, 5.6) : who === "ali" ? new THREE.Fog(bg, 3, 13) : new THREE.Fog(bg, 22, 54);

    const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 120);
    scene.add(new THREE.HemisphereLight(V.outdoor ? "#fff6e5" : "#ffffff", V.outdoor ? "#8fb27a" : "#b8c2e8", dark ? 0.25 : V.outdoor ? 1.0 : 1.1));
    const sun = new THREE.DirectionalLight(V.outdoor ? "#fff1d6" : "#ffffff", dark ? 0.2 : V.outdoor ? 1.7 : 1.25);
    sun.position.set(COLS + 16, 30, ROWS - 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    const span = Math.max(COLS, ROWS) + 6;
    Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span });
    sun.target.position.set(COLS, 0, ROWS);
    scene.add(sun, sun.target);

    const disposables: { dispose: () => void }[] = [];
    const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
      disposables.push(m);
      return m;
    };
    const geo = <G extends THREE.BufferGeometry>(g: G) => {
      disposables.push(g);
      return g;
    };
    const add = (m: THREE.Object3D, x: number, y: number, z: number) => {
      m.position.set(x, y, z);
      scene.add(m);
      return m;
    };

    /* Aynı parçalar tek bir InstancedMesh ile çizilir: çok detay, az çizim çağrısı */
    type Batch = { g: THREE.BufferGeometry; m: THREE.Material; list: THREE.Matrix4[]; colors: (THREE.Color | null)[]; cast: boolean };
    const batches = new Map<string, Batch>();
    const dummy = new THREE.Object3D();
    // Önce yön (ry), sonra eğim (rx): yoksa döndürülmüş bankların sırtlığı ve yan duvardaki saatler yamuk çıkıyordu
    dummy.rotation.order = "YXZ";
    const white = new THREE.Color("#ffffff");
    type PutOpts = { rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number; color?: string; cast?: boolean };
    const put = (key: string, g: () => THREE.BufferGeometry, m: () => THREE.Material, x: number, y: number, z: number, o: PutOpts = {}) => {
      let b = batches.get(key);
      if (!b) {
        b = { g: geo(g()), m: m(), list: [], colors: [], cast: o.cast ?? true };
        batches.set(key, b);
      }
      dummy.position.set(x, y, z);
      dummy.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
      dummy.scale.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
      dummy.updateMatrix();
      b.list.push(dummy.matrix.clone());
      b.colors.push(o.color ? new THREE.Color(o.color) : null);
    };
    const box = (w: number, h: number, d: number) => () => new THREE.BoxGeometry(w, h, d);
    const cyl = (rt: number, rb: number, h: number, seg = 10) => () => new THREE.CylinderGeometry(rt, rb, h, seg);
    const tint = (extra: THREE.MeshStandardMaterialParameters = {}) => () => mat("#ffffff", extra);
    const solid = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => () => mat(color, extra);
    /* Yerel eksenlere göre yerleştirme: (lx sağ, lz ileri) → dünya */
    const local = (cx: number, cz: number, ry: number) => (lx: number, lz: number) => [cx + Math.cos(ry) * lx + Math.sin(ry) * lz, cz - Math.sin(ry) * lx + Math.cos(ry) * lz] as const;

    const WOOD = "#c99a6b";
    const METAL = "#9aa3c7";
    const PALETTE = ["#e0566a", "#f4d985", "#93d3be", "#6d84e3", "#c3b4ef", "#f6b89c", "#2b8a6c", "#8b74d6"];

    /* ---------------- Zemin ---------------- */
    const tTex = tactileTexture();
    disposables.push(tTex);
    const tactileMat = mat("#ffffff", { map: tTex, emissive: new THREE.Color(dark ? "#6b5a1c" : "#000000") });
    const floorKind = (x: number, y: number) => {
      const ch = cell(x, y);
      if ("g.oNQTRK".includes(ch)) return ch;
      // Eşya karelerinin altı: komşulardaki en yaygın zemin
      const n = [cell(x - 1, y), cell(x + 1, y), cell(x, y - 1), cell(x, y + 1)].filter((c) => "g.oNQ".includes(c));
      return n.sort((a, b) => n.filter((c) => c === b).length - n.filter((c) => c === a).length)[0] ?? (V.outdoor ? "g" : ".");
    };
    const floorColor = (k: string, x: number, y: number) => {
      const odd = (x + y) % 2 === 1;
      if (k === "g") return ["#8cc56f", "#84bd68", "#93ca77"][Math.floor(rand(x, y) * 3)];
      if (k === "o") return odd ? V.floorA : V.floorB;
      if (k === "N") return odd ? "#f8d9c8" : "#f3cfbc";
      if (k === "Q") return "#cfdcff";
      if (k === "T") return "#e4e9fc";
      return odd ? V.floorA : V.floorB;
    };
    const floorGeo = () => new THREE.PlaneGeometry(TILE, TILE);
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const ch = cell(x, y);
        if (isWall(ch)) continue;
        const cx = center(x);
        const cz = center(y);
        if (ch === "K") {
          const f = new THREE.Mesh(geo(floorGeo()), tactileMat);
          f.rotation.x = -Math.PI / 2;
          f.receiveShadow = true;
          add(f, cx, 0.005, cz);
          continue;
        }
        const k = floorKind(x, y);
        put("floor", floorGeo, tint({ roughness: 0.92 }), cx, 0, cz, { rx: -Math.PI / 2, color: floorColor(k, x, y), cast: false });
        if (k === "g" && !dark) {
          // Çim tutamları ve küçük çiçekler
          for (let i = 0; i < 7; i++) {
            const gx = cx + (rand(x * 7 + i, y) - 0.5) * 1.8;
            const gz = cz + (rand(x, y * 7 + i) - 0.5) * 1.8;
            put("tuft", () => new THREE.ConeGeometry(0.05, 0.2, 4), tint({ roughness: 1 }), gx, 0.1, gz, { ry: rand(i, x), color: i % 2 ? "#6fae55" : "#7dbb5f", cast: false });
          }
          if (rand(x, y + 3) < 0.35)
            for (let i = 0; i < 3; i++)
              put("flower", () => new THREE.SphereGeometry(0.045, 6, 5), tint({ roughness: 0.6 }), cx + (rand(i, x + y) - 0.5) * 1.6, 0.12, cz + (rand(x + y, i) - 0.5) * 1.6, {
                color: ["#ffffff", "#f4d985", "#f7a1bf", "#c3b4ef"][Math.floor(rand(x + i, y) * 4)],
                cast: false,
              });
        }
        if (k === "o" && !dark) {
          // Taş döşeme derzleri
          for (const off of [-0.5, 0.5]) {
            put("joint", box(TILE, 0.004, 0.03), solid("#b9b2a2"), cx, 0.003, cz + off, { cast: false });
            put("joint", box(TILE, 0.004, 0.03), solid("#b9b2a2"), cx + off, 0.003, cz, { ry: Math.PI / 2, cast: false });
          }
        }
      }

    /* ---------------- Duvarlar ---------------- */
    const wallMat = mat(V.wall);
    const wallTopMat = mat(V.wallTop);
    let wallCount = 0;
    for (const row of MAP) for (const ch of row) if (isWall(ch)) wallCount++;
    const walls = new THREE.InstancedMesh(geo(new THREE.BoxGeometry(TILE, 2.4, TILE)), [wallMat, wallMat, wallTopMat, wallMat, wallMat, wallMat], wallCount);
    walls.castShadow = true;
    walls.receiveShadow = true;
    let wi = 0;
    const m4 = new THREE.Matrix4();
    const DIRS: [number, number][] = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ];
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const ch = cell(x, y);
        if (!isWall(ch)) continue;
        const cx = center(x);
        const cz = center(y);
        m4.makeTranslation(cx, 1.2, cz);
        walls.setMatrixAt(wi++, m4);
        // Odaya bakan her yüze süsleme
        for (const [dx, dz] of DIRS) {
          const nb = cell(x + dx, y + dz);
          if (isWall(nb) || x + dx < 0 || y + dz < 0 || x + dx >= COLS || y + dz >= ROWS) continue;
          const ry = Math.atan2(dx, dz);
          const fx = cx + (dx * TILE) / 2;
          const fz = cz + (dz * TILE) / 2;
          const at = local(fx, fz, ry);
          const outside = V.outdoor && "goKTR".includes(floorKind(x + dx, y + dz));
          if (outside) {
            const [px, pz] = at(0, 0.03);
            put("plinth", box(TILE, 0.45, 0.06), solid("#b9775a", { roughness: 1 }), px, 0.22, pz, { ry });
          } else {
            const [wx, wz] = at(0, 0.012);
            put("wains", box(TILE, 1.0, 0.02), tint(), wx, 0.5, wz, { ry, color: V.trim, cast: false });
            const [bx, bz] = at(0, 0.03);
            put("base", box(TILE, 0.12, 0.04), solid("#3a4270"), bx, 0.06, bz, { ry, cast: false });
            put("rail", box(TILE, 0.05, 0.04), solid("#ffffff"), bx, 1.02, bz, { ry, cast: false });
          }
          if (ch === "L") {
            for (let i = 0; i < 3; i++) {
              const lx = (i - 1) * 0.62;
              const col = V.locker[(x + y + i) % V.locker.length];
              const [px, pz] = at(lx, 0.08);
              put("locker", box(0.58, 1.8, 0.14), tint({ roughness: 0.45, metalness: 0.25 }), px, 0.92, pz, { ry, color: col });
              for (let v = 0; v < 3; v++) {
                const [vx, vz] = at(lx, 0.155);
                put("vent", box(0.3, 0.022, 0.012), solid("#232a4d"), vx, 1.62 - v * 0.06, vz, { ry, cast: false });
              }
              const [hx, hz] = at(lx + 0.2, 0.165);
              put("lhandle", box(0.035, 0.16, 0.03), solid(METAL, { metalness: 0.7, roughness: 0.3 }), hx, 1.0, hz, { ry, cast: false });
              const [nx2, nz2] = at(lx, 0.155);
              put("lplate", box(0.12, 0.06, 0.01), solid("#ffffff"), nx2, 1.74, nz2, { ry, cast: false });
            }
          } else if (ch === "W") {
            const [px, pz] = at(0, 0.03);
            put("wframe", box(1.5, 1.25, 0.08), solid("#ffffff", { roughness: 0.5 }), px, 1.5, pz, { ry });
            const [gx, gz] = at(0, 0.075);
            put("glass", box(1.36, 1.1, 0.02), solid("#cfe6ff", { emissive: new THREE.Color(dark ? "#000000" : "#8fb9e8"), emissiveIntensity: 0.45, roughness: 0.08, metalness: 0.2 }), gx, 1.5, gz, {
              ry,
              cast: false,
            });
            const [mx, mz] = at(0, 0.09);
            put("mull", box(0.05, 1.1, 0.03), solid("#ffffff"), mx, 1.5, mz, { ry, cast: false });
            put("mull", box(0.05, 1.36, 0.03), solid("#ffffff"), mx, 1.5, mz, { ry, rz: Math.PI / 2, cast: false });
            const [sx2, sz2] = at(0, 0.12);
            put("sill", box(1.7, 0.06, 0.2), solid("#f4f1ea"), sx2, 0.86, sz2, { ry });
            if (!outside) {
              // Perde kenarları
              for (const side of [-0.82, 0.82]) {
                const [cx2, cz2] = at(side, 0.1);
                put("curtain", box(0.2, 1.5, 0.05), tint({ roughness: 1 }), cx2, 1.45, cz2, { ry, color: V.trim });
              }
            }
          } else if (!outside && rand(x * 3 + dx, y * 5 + dz) < 0.22) {
            // Afiş ya da çocuk resmi
            const [px, pz] = at((rand(x, y) - 0.5) * 0.6, 0.02);
            put("posterF", box(0.78, 0.58, 0.02), solid("#ffffff"), px, 1.6, pz, { ry, cast: false });
            const [qx, qz] = at((rand(x, y) - 0.5) * 0.6, 0.035);
            put("poster", box(0.66, 0.46, 0.01), tint({ roughness: 0.9 }), qx, 1.6, qz, { ry, color: PALETTE[Math.floor(rand(y, x) * PALETTE.length)], cast: false });
          } else if (!outside && rand(x * 11 + dx, y * 13 + dz) < 0.06) {
            const [px, pz] = at(0, 0.04);
            put("clock", cyl(0.2, 0.2, 0.05, 20), solid("#ffffff"), px, 1.95, pz, { ry, rx: Math.PI / 2 });
            const [kx, kz] = at(0, 0.07);
            put("hand", box(0.02, 0.16, 0.01), solid("#232a4d"), kx, 1.99, kz, { ry, cast: false });
            put("hand", box(0.02, 0.11, 0.01), solid("#232a4d"), kx, 1.95, kz, { ry, rz: 1.9, cast: false });
          }
        }
      }
    walls.instanceMatrix.needsUpdate = true;
    scene.add(walls);

    /* ---------------- Eşyalar ---------------- */
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const ch = cell(x, y);
        const cx = center(x);
        const cz = center(y);
        if (ch === "T") {
          const { a, n } = stairRun(MAP, x, y);
          const i = x - a;
          if (i === 0 || i === n - 1) {
            for (let k = 0; k < 4; k++) {
              const sx = i === 0 ? cx - TILE / 2 + (k + 0.5) * (TILE / 4) : cx + TILE / 2 - (k + 0.5) * (TILE / 4);
              const sh = (k + 1) * 0.175;
              put("step", box(TILE / 4, 1, TILE), tint(), sx, sh / 2, cz, { sy: sh, color: k % 2 ? "#cdd4f0" : "#dde2f6" });
              put("nosing", box(0.06, 0.02, TILE), solid("#f4d985"), sx + (i === 0 ? -TILE / 8 : TILE / 8) + (i === 0 ? 0.03 : -0.03), sh + 0.01, cz, { cast: false });
            }
          } else put("step", box(TILE, 1, TILE), tint(), cx, 0.35, cz, { sy: 0.7, color: "#d5dbf3" });
          // Korkuluk: merdivenin kuzey ve güney kenarında
          for (const side of [-1, 1]) {
            if (cell(x, y + side) === "T") continue;
            const ez = cz + side * (TILE / 2 - 0.08);
            const hy = stairHeight(MAP, cx, cz) + 0.95;
            put("hrail", box(TILE, 0.05, 0.05), solid("#4c63c9", { metalness: 0.4, roughness: 0.4 }), cx, hy, ez);
            put("hpost", cyl(0.025, 0.025, 1, 6), solid("#4c63c9", { metalness: 0.4, roughness: 0.4 }), cx, hy / 2, ez, { sy: hy });
          }
        }
        if (ch === "D") {
          // Dar kapı: iki kalın kanat arasında 70 cm boşluk
          const horiz = isWall(cell(x, y - 1)) && isWall(cell(x, y + 1));
          for (const s2 of [-0.62, 0.62]) {
            put("dpost", box(TILE * 0.9, 2.4, 0.6), () => wallMat, horiz ? cx : cx + s2, 1.2, horiz ? cz + s2 : cz, { ry: horiz ? 0 : Math.PI / 2 });
            put("dframe", box(TILE * 0.92, 2.1, 0.06), solid("#8b74d6"), horiz ? cx : cx + s2 * 0.48, 1.05, horiz ? cz + s2 * 0.48 : cz, { ry: horiz ? 0 : Math.PI / 2, cast: false });
          }
          put("lintel", box(TILE * 0.9, 0.3, 2), () => wallTopMat, cx, 2.25, cz, { ry: horiz ? 0 : Math.PI / 2 });
        }
        if (ch === "R") {
          const horiz = cell(x - 1, y) === "R" || cell(x + 1, y) === "R";
          const ry = horiz ? Math.PI / 2 : 0;
          const at = local(cx, cz, ry);
          put("ramp", box(TILE * 0.95, 0.08, TILE), solid("#b6c3f2"), cx, 0.04, cz, { ry, cast: false });
          for (const sx of [-0.85, 0.85]) {
            const [ex, ez] = at(sx, 0);
            const [tx2, tz2] = at(sx * 0.95, 0);
            put("stripe", box(0.08, 0.01, TILE), solid("#f4d985"), tx2, 0.085, tz2, { ry, cast: false });
            put("rrail", box(0.06, 0.06, TILE), solid("#4c63c9", { metalness: 0.4, roughness: 0.4 }), ex, 0.9, ez, { ry });
            for (const pz of [-0.8, 0.8]) {
              const [qx, qz] = at(sx, pz);
              put("rpost", cyl(0.03, 0.03, 0.9, 8), solid("#4c63c9", { metalness: 0.4, roughness: 0.4 }), qx, 0.45, qz);
            }
          }
          const first = horiz ? cell(x - 1, y) !== "R" : cell(x, y - 1) !== "R";
          if (first) {
            const sign = new THREE.Mesh(geo(new THREE.PlaneGeometry(1.1, 0.42)), mat("#ffffff", { map: labelTexture("♿ RAMPA", "#4c63c9", "#ffffff"), side: THREE.DoubleSide }));
            const [px, pz] = at(-1.05, -0.6);
            add(sign, px, 1.6, pz).rotation.y = ry + Math.PI / 2;
            put("spost", cyl(0.03, 0.03, 1.4, 8), solid("#4c63c9"), px, 0.7, pz);
          }
        }
        if (ch === "c") {
          // Sıra ve sandalye
          put("dtop", box(1.2, 0.05, 0.65), solid(WOOD, { roughness: 0.6 }), cx, 0.74, cz - 0.2);
          for (const [lx, lz] of [
            [-0.55, -0.48],
            [0.55, -0.48],
            [-0.55, 0.08],
            [0.55, 0.08],
          ])
            put("dleg", cyl(0.025, 0.025, 0.72, 6), solid(METAL, { metalness: 0.5, roughness: 0.4 }), cx + lx, 0.36, cz + lz);
          put("book", box(0.3, 0.05, 0.22), tint(), cx - 0.25, 0.79, cz - 0.25, { color: PALETTE[(x + y) % PALETTE.length], ry: 0.2 });
          put("pencil", cyl(0.01, 0.01, 0.18, 5), solid("#f4d985"), cx + 0.2, 0.775, cz - 0.2, { rz: Math.PI / 2, ry: 0.6, cast: false });
          const chairCol = PALETTE[(x * 3 + y) % PALETTE.length];
          put("cseat", box(0.45, 0.05, 0.42), tint({ roughness: 0.6 }), cx, 0.45, cz + 0.45, { color: chairCol });
          put("cback", box(0.45, 0.36, 0.04), tint({ roughness: 0.6 }), cx, 0.7, cz + 0.68, { color: chairCol });
          for (const [lx, lz] of [
            [-0.19, 0.27],
            [0.19, 0.27],
            [-0.19, 0.63],
            [0.19, 0.63],
          ])
            put("cleg", cyl(0.018, 0.018, 0.45, 5), solid(METAL, { metalness: 0.5 }), cx + lx, 0.22, cz + lz);
        }
        if (ch === "h") {
          // Çift yüzlü kitaplık, raflar dolu
          const woodM = solid("#a8744f", { roughness: 0.7 });
          for (const sx of [-0.87, 0.87]) put("hside", box(0.05, 1.9, 0.5), woodM, cx + sx, 0.95, cz);
          for (const sy of [0.04, 0.5, 0.96, 1.42, 1.88]) put("hshelf", box(1.74, 0.04, 0.5), woodM, cx, sy, cz);
          put("hback", box(1.7, 1.86, 0.02), solid("#8a5d3e"), cx, 0.95, cz, { cast: false });
          for (const [si, sy] of [0.06, 0.52, 0.98, 1.44].entries())
            for (const side of [-1, 1]) {
              let bx = -0.8;
              let k = 0;
              while (bx < 0.78) {
                const w = 0.05 + rand(x * 31 + k, y * 17 + si + side) * 0.05;
                const h = 0.24 + rand(k, x + y * 3 + si) * 0.14;
                if (rand(k * 5 + side, si + x) > 0.08) {
                  const lean = rand(k, si * 3 + side) > 0.93 ? 0.25 : 0;
                  put("hbook", box(1, 1, 0.17), tint({ roughness: 0.8 }), cx + bx + w / 2, sy + h / 2, cz + side * 0.12, {
                    sx: w,
                    sy: h,
                    rz: lean,
                    color: PALETTE[Math.floor(rand(x + k * 7, y + si * 11 + side) * PALETTE.length)],
                    cast: false,
                  });
                }
                bx += w + 0.006;
                k++;
              }
            }
        }
        if (ch === "t") {
          // Ağaç: gövde, toprak halkası ve üç katlı yaprak kümesi
          const s3 = 0.85 + rand(x, y) * 0.35;
          put("soil", cyl(0.6, 0.65, 0.06, 16), solid("#7a5a3c"), cx, 0.03, cz, { cast: false });
          put("trunk", cyl(0.12, 0.2, 1.8, 8), solid("#7a4f33", { roughness: 1 }), cx, 0.9 * s3, cz, { sy: s3 });
          put("branch", cyl(0.04, 0.07, 0.8, 6), solid("#7a4f33", { roughness: 1 }), cx + 0.2, 1.5 * s3, cz, { rz: -0.8 });
          const greens = ["#4f9a5a", "#5fae64", "#3f8a55", "#6dbb6a"];
          for (const [ox, oy, oz, r] of [
            [0, 2.1, 0, 0.95],
            [0.45, 1.75, 0.2, 0.7],
            [-0.4, 1.8, -0.25, 0.72],
            [0.05, 2.65, 0.1, 0.6],
          ])
            put("leaf", () => new THREE.IcosahedronGeometry(1, 1), tint({ roughness: 0.9, flatShading: true }), cx + ox * s3, oy * s3, cz + oz * s3, {
              sx: r * s3,
              sy: r * s3 * 0.9,
              sz: r * s3,
              ry: rand(x + ox, y),
              color: greens[Math.floor(rand(x * 3 + oy, y) * greens.length)],
            });
        }
        if (ch === "p") {
          put("pot", cyl(0.26, 0.19, 0.48, 14), solid("#c96f4a", { roughness: 0.8 }), cx, 0.24, cz);
          put("potrim", cyl(0.28, 0.28, 0.06, 14), solid("#b25f3d"), cx, 0.48, cz);
          for (let i = 0; i < 6; i++) {
            const a2 = (i / 6) * Math.PI * 2 + rand(x, y);
            put("pleaf", () => new THREE.SphereGeometry(1, 8, 6), tint({ roughness: 0.8 }), cx + Math.cos(a2) * 0.18, 0.75 + (i % 2) * 0.15, cz + Math.sin(a2) * 0.18, {
              sx: 0.09,
              sy: 0.32,
              sz: 0.16,
              ry: -a2,
              rz: Math.cos(a2) * 0.5,
              rx: Math.sin(a2) * 0.5,
              color: i % 2 ? "#3f8a55" : "#5fae64",
            });
          }
        }
        if (ch === "f") {
          // Bank: üç tahta oturak, iki sırt tahtası, metal ayaklar
          const ry = V.outdoor ? rand(x, y) * 0.6 - 0.3 : isWall(cell(x, y - 1)) ? 0 : isWall(cell(x, y + 1)) ? Math.PI : 0;
          const at = local(cx, cz, ry);
          for (const lz of [-0.16, 0, 0.16]) {
            const [px, pz] = at(0, lz);
            put("slat", box(1.5, 0.05, 0.13), solid(WOOD, { roughness: 0.7 }), px, 0.45, pz, { ry });
          }
          for (const hy of [0.65, 0.82]) {
            const [px, pz] = at(0, -0.27);
            put("slat", box(1.5, 0.05, 0.13), solid(WOOD, { roughness: 0.7 }), px, hy, pz, { ry, rx: 1.35 });
          }
          for (const lx of [-0.62, 0.62]) {
            const [px, pz] = at(lx, 0);
            put("bleg", box(0.06, 0.45, 0.45), solid("#3a4270", { metalness: 0.4 }), px, 0.22, pz, { ry });
          }
        }
        if (ch === "b") {
          // Kantin masası: tepsiler, tabaklar, bardaklar
          put("btop", box(1.6, 0.06, 1.0), solid("#f0a35e", { roughness: 0.5 }), cx, 0.75, cz);
          for (const [lx, lz] of [
            [-0.7, -0.4],
            [0.7, -0.4],
            [-0.7, 0.4],
            [0.7, 0.4],
          ])
            put("bleg2", cyl(0.04, 0.04, 0.75, 6), solid("#232a4d"), cx + lx, 0.37, cz + lz);
          for (const [lx, lz] of [
            [-0.4, -0.22],
            [0.4, 0.22],
            [0.35, -0.25],
          ]) {
            put("tray", box(0.42, 0.02, 0.3), tint({ roughness: 0.4 }), cx + lx, 0.79, cz + lz, { color: PALETTE[Math.floor(rand(x + lx, y + lz) * PALETTE.length)] });
            put("plate", cyl(0.1, 0.08, 0.02, 14), solid("#ffffff", { roughness: 0.3 }), cx + lx - 0.06, 0.81, cz + lz);
            put("food", () => new THREE.SphereGeometry(0.06, 8, 6), tint(), cx + lx - 0.06, 0.83, cz + lz, { sy: 0.5, color: ["#f4d985", "#e0566a", "#93d3be"][Math.floor(rand(lx, x) * 3)], cast: false });
            put("cup", cyl(0.035, 0.03, 0.1, 10), solid("#dfe6fb", { roughness: 0.2 }), cx + lx + 0.13, 0.85, cz + lz + 0.05);
          }
        }
        // Duvara dayalı eşyalar ön yüzlerini odaya çevirir (komşu duvarın tersi)
        const faceRoom = () => {
          for (const [dx, dz] of DIRS) if (isWall(cell(x + dx, y + dz))) return { fx: -dx, fz: -dz, back: 1 };
          return { fx: 0, fz: 1, back: 0 };
        };
        if (ch === "x") {
          // Çöp ve geri dönüşüm kutuları
          const cols = ["#4c63c9", "#2b8a6c", "#f4d985"];
          for (const [i, ox] of [-0.42, 0, 0.42].entries()) {
            put("bin", cyl(0.17, 0.15, 0.62, 14), tint({ roughness: 0.5 }), cx + ox, 0.31, cz, { color: cols[i] });
            put("binlid", cyl(0.185, 0.185, 0.05, 14), solid("#232a4d"), cx + ox, 0.64, cz);
            put("binicon", box(0.12, 0.12, 0.01), solid("#ffffff"), cx + ox, 0.42, cz - 0.17, { cast: false });
          }
        }
        if (ch === "v") {
          // İçecek otomatı: ışıklı vitrin, raflarda renkli şişeler, para ve çıkış yuvası
          const { fx, fz, back } = faceRoom();
          const ry = Math.atan2(fx, fz);
          const at = local(cx - fx * back * 0.45, cz - fz * back * 0.45, ry);
          const [bx, bz] = at(0, 0);
          put("vbody", box(1.1, 1.95, 0.75), solid("#e0566a", { roughness: 0.4, metalness: 0.2 }), bx, 0.98, bz, { ry });
          const [gx, gz] = at(-0.12, 0.38);
          put("vglass", box(0.7, 1.3, 0.02), solid("#dff3ff", { emissive: new THREE.Color("#bfe3ff"), emissiveIntensity: dark ? 0.2 : 0.7, roughness: 0.1 }), gx, 1.15, gz, { ry, cast: false });
          for (let r = 0; r < 4; r++)
            for (let i = 0; i < 4; i++) {
              const [qx, qz] = at(-0.37 + i * 0.17, 0.34);
              put("vbottle", cyl(0.04, 0.04, 0.2, 8), tint({ roughness: 0.3 }), qx, 0.62 + r * 0.3, qz, { color: PALETTE[(r * 4 + i + x) % PALETTE.length], cast: false });
            }
          const [px, pz] = at(0.38, 0.39);
          put("vpanel", box(0.2, 0.5, 0.02), solid("#232a4d"), px, 1.25, pz, { ry, cast: false });
          const [sx2, sz2] = at(0, 0.39);
          put("vslot", box(0.6, 0.18, 0.03), solid("#232a4d"), sx2, 0.3, sz2, { ry, cast: false });
        }
        if (ch === "u") {
          // Su sebili: ayak, hazne, musluk ve yanında bardak
          const { fx, fz, back } = faceRoom();
          const ox = cx - fx * back * 0.55;
          const oz = cz - fz * back * 0.55;
          put("upost", cyl(0.12, 0.16, 0.85, 12), solid("#dfe4f6", { metalness: 0.3, roughness: 0.4 }), ox, 0.42, oz);
          put("ubasin", cyl(0.32, 0.24, 0.12, 18), solid("#c4cbe6", { metalness: 0.5, roughness: 0.3 }), ox, 0.9, oz);
          put("utank", cyl(0.17, 0.17, 0.45, 16), solid("#9fd3ff", { emissive: new THREE.Color("#5aa8e8"), emissiveIntensity: 0.3, roughness: 0.1 }), ox, 1.2, oz, { cast: false });
          put("utap", box(0.05, 0.05, 0.16), solid("#4c63c9"), ox + fx * 0.2, 0.99, oz + fz * 0.2, { ry: Math.atan2(fx, fz) });
          put("cup", cyl(0.035, 0.03, 0.1, 10), solid("#ffffff", { roughness: 0.2 }), ox + fz * 0.2, 1.01, oz + fx * 0.2);
        }
        if (ch === "l") {
          // Bahçe lambası: ince direk, kol ve sıcak ışıklı fener
          put("lbase", cyl(0.16, 0.2, 0.25, 10), solid("#232a4d"), cx, 0.12, cz);
          put("lpost", cyl(0.05, 0.06, 2.8, 8), solid("#2f3a66", { metalness: 0.5, roughness: 0.4 }), cx, 1.4, cz);
          put("lhead", cyl(0.14, 0.22, 0.3, 8), solid("#2f3a66", { metalness: 0.5 }), cx, 2.95, cz);
          put("lglow", () => new THREE.SphereGeometry(0.15, 12, 8), solid("#fff3c4", { emissive: new THREE.Color("#ffd98a"), emissiveIntensity: dark ? 0.4 : 0.9 }), cx, 2.76, cz, { cast: false });
        }
        if (ch === "k") {
          // Çiçek tarhı: tuğla kenar, toprak ve renkli çiçekler
          put("kedge", box(1.8, 0.28, 1.8), solid("#b9775a", { roughness: 1 }), cx, 0.14, cz);
          put("ksoil", box(1.62, 0.04, 1.62), solid("#6b4a30"), cx, 0.29, cz, { cast: false });
          for (let i = 0; i < 14; i++) {
            const fx2 = cx + (rand(x * 5 + i, y) - 0.5) * 1.4;
            const fz2 = cz + (rand(x, y * 5 + i) - 0.5) * 1.4;
            put("kstem", cyl(0.012, 0.012, 0.3, 4), solid("#4f9a5a"), fx2, 0.45, fz2, { cast: false });
            put("kbloom", () => new THREE.SphereGeometry(0.07, 7, 5), tint({ roughness: 0.6 }), fx2, 0.62, fz2, {
              color: ["#e0566a", "#f4d985", "#f7a1bf", "#c3b4ef", "#ffffff"][Math.floor(rand(i, x + y) * 5)],
              cast: false,
            });
          }
        }
        if (ch === "Q") {
          // Sessiz köşe: halı, minder, bitki ve sıcak ışıklı lambader
          put("rug", cyl(0.9, 0.9, 0.02, 28), solid("#b9c6ee", { roughness: 1 }), cx, 0.01, cz, { cast: false });
          const bean = new THREE.Mesh(geo(new THREE.SphereGeometry(0.55, 18, 14)), mat("#97a9ef"));
          bean.scale.y = 0.6;
          bean.castShadow = true;
          add(bean, cx + 0.3, 0.3, cz + 0.3);
          put("pot", cyl(0.26, 0.19, 0.48, 14), solid("#c96f4a", { roughness: 0.8 }), cx + 0.65, 0.24, cz - 0.65);
          put("pleaf", () => new THREE.SphereGeometry(1, 8, 6), tint({ roughness: 0.8 }), cx + 0.65, 0.72, cz - 0.65, { sx: 0.25, sy: 0.35, sz: 0.25, color: "#5fae64" });
          put("lpole", cyl(0.02, 0.02, 1.5, 6), solid("#232a4d"), cx - 0.7, 0.75, cz - 0.7);
          put("lshade", cyl(0.12, 0.22, 0.25, 14), solid("#fff3c4", { emissive: new THREE.Color("#ffd98a"), emissiveIntensity: 0.8 }), cx - 0.7, 1.55, cz - 0.7, { cast: false });
          add(new THREE.PointLight("#ffd98a", dark ? 0.4 : 1.6, 4), cx - 0.6, 1.4, cz - 0.6);
          put("phone", box(0.24, 0.12, 0.08), solid("#232a4d"), cx + 0.3, 0.68, cz + 0.3, { rx: -0.4 });
        }
        if (ch === "P") {
          const tex = boardTexture();
          disposables.push(tex);
          const board = new THREE.Mesh(geo(new THREE.BoxGeometry(1.7, 1.25, 0.08)), [mat("#232a4d"), mat("#232a4d"), mat("#232a4d"), mat("#232a4d"), mat("#ffffff", { map: tex }), mat("#232a4d")]);
          board.castShadow = true;
          add(board, cx, 1.35, cz);
          for (const sx of [-0.7, 0.7]) put("ppost", cyl(0.04, 0.04, 0.8, 8), solid("#232a4d"), cx + sx, 0.4, cz);
          put("pfeet", box(0.5, 0.04, 0.3), solid("#232a4d"), cx - 0.7, 0.02, cz);
          put("pfeet", box(0.5, 0.04, 0.3), solid("#232a4d"), cx + 0.7, 0.02, cz);
        }
        if (ch === "G" || ch === "M") {
          // Kapı: kasa, kol, cam ve numara levhası; ışıklı halka hedefi gösterir
          const isG = ch === "G";
          const dz = isG ? cz - TILE / 2 + 0.06 : cz + TILE / 2 - 0.06;
          const out = isG ? 1 : -1;
          const doorCol = isG ? "#2b8a6c" : "#8b74d6";
          put("dkasa", box(1.32, 2.18, 0.08), solid("#ffffff"), cx, 1.09, dz, { cast: false });
          put("door", box(1.1, 2.0, 0.1), solid(doorCol, { roughness: 0.5 }), cx, 1.0, dz + out * 0.04);
          put("dglass", box(0.3, 0.6, 0.02), solid("#cfe6ff", { emissive: new THREE.Color("#8fb9e8"), emissiveIntensity: 0.4, roughness: 0.1 }), cx + 0.25, 1.4, dz + out * 0.1, { cast: false });
          put("dknob", () => new THREE.SphereGeometry(0.05, 10, 8), solid("#f4d985", { metalness: 0.7, roughness: 0.3 }), cx - 0.4, 1.0, dz + out * 0.12, { cast: false });
          const sign = new THREE.Mesh(
            geo(new THREE.PlaneGeometry(1.3, 0.45)),
            mat("#ffffff", { map: labelTexture(isG ? "SINIF 4-A" : "♪ MÜZİK", doorCol, "#ffffff"), emissive: new THREE.Color("#222222") }),
          );
          const sg = add(sign, cx, 2.3, dz + out * 0.1);
          if (!isG) sg.rotation.y = Math.PI;
          const glow = new THREE.PointLight(isG ? "#93d3be" : "#c3b4ef", dark ? 0.6 : 2.2, 6);
          add(glow, cx, 1.6, cz);
          const pad = new THREE.Mesh(geo(new THREE.RingGeometry(0.5, 0.75, 32)), mat(isG ? "#93d3be" : "#c3b4ef", { emissive: new THREE.Color(isG ? "#2b8a6c" : "#6a55b8"), side: THREE.DoubleSide }));
          pad.rotation.x = -Math.PI / 2;
          pad.name = "pad";
          add(pad, cx, 0.02, cz);
        }
        if (ch === "A") {
          // Danışma masası
          put("desk", box(1.5, 0.95, 0.55), solid(WOOD, { roughness: 0.6 }), cx + 0.2, 0.47, cz + 0.45);
          put("desktop", box(1.6, 0.05, 0.65), solid("#8a5d3e"), cx + 0.2, 0.97, cz + 0.45);
          put("monitor", box(0.45, 0.3, 0.03), solid("#232a4d"), cx + 0.5, 1.2, cz + 0.4, { ry: Math.PI });
          put("bell", () => new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), solid("#f4d985", { metalness: 0.7, roughness: 0.3 }), cx - 0.2, 1.0, cz + 0.35);
        }
        if (ch === "S") {
          // Giriş: paspas ve (iç mekânlarda) en yakın duvarda tabela
          put("mat", box(1.2, 0.02, 0.8), solid("#4c63c9", { roughness: 1 }), cx, 0.01, cz, { cast: false });
          if (!V.outdoor) {
            const wdir = (
              [
                ["w", -1, 0, Math.PI / 2],
                ["n", 0, -1, 0],
                ["s", 0, 1, Math.PI],
                ["e", 1, 0, -Math.PI / 2],
              ] as const
            ).find(([, dx, dz]) => isWall(cell(x + dx, y + dz)));
            if (wdir) {
              const [, dx, dz, ry] = wdir;
              const sign = new THREE.Mesh(geo(new THREE.PlaneGeometry(1.2, 0.45)), mat("#ffffff", { map: labelTexture("GİRİŞ", "#4c63c9", "#ffffff") }));
              add(sign, cx + dx * (TILE / 2 - 0.03), 2.05, cz + dz * (TILE / 2 - 0.03)).rotation.y = ry;
            }
          }
        }
      }

    // Mekân tabelaları
    for (const sg of V.signs) {
      const d = { n: [0, -1, 0], s: [0, 1, Math.PI], w: [-1, 0, Math.PI / 2], e: [1, 0, -Math.PI / 2] }[sg.side];
      const onLocker = cell(sg.x + d[0], sg.y + d[1]) === "L";
      const off = TILE / 2 - (onLocker ? 0.18 : 0.03);
      const sign = new THREE.Mesh(geo(new THREE.PlaneGeometry(1.5, 0.45)), mat("#ffffff", { map: labelTexture(sg.text, sg.bg, "#ffffff", 320, 96, 40) }));
      add(sign, center(sg.x) + d[0] * off, onLocker ? 2.15 : 2.05, center(sg.y) + d[1] * off).rotation.y = d[2];
    }

    // Oyuncu
    // Elif ve Zeynep kız öğrenciler: farklı saç modelleri
    const player = makePerson(prof.renk, chair, 2, who === "elif" ? 0 : who === "zeynep" ? 2 : undefined);
    scene.add(player);
    const s = st.current;

    // Kalabalık: yürüyen ve oturan öğrenciler
    const npcs: Npc[] = [];
    const npcColors = ["#f6b89c", "#93d3be", "#c3b4ef", "#97a9ef", "#f4d985", "#e0566a", "#6d84e3"];
    V.walkers.forEach(([ax, ay, bx, by, speed], i) => {
      const m = makePerson(npcColors[i % npcColors.length], false, i + 3, i % 2 ? undefined : i / 2);
      scene.add(m);
      npcs.push({ mesh: m, a: new THREE.Vector2(center(ax), center(ay)), b: new THREE.Vector2(center(bx), center(by)), t: rand(i, ax), speed, still: false, phase: 0 });
    });
    V.seated.forEach(([sx, sy], i) => {
      const m = makePerson(npcColors[(i + 2) % npcColors.length], false, i + 11, i % 2 ? i : undefined);
      // Oturan duruş: gövde aşağıda, bacaklar öne
      m.position.y = -0.17;
      for (const c of m.children) if (c.name === "legL" || c.name === "legR") c.rotation.x = 1.45;
      scene.add(m);
      // En yakın masaya ya da sıraya dön
      let fx = 0;
      let fz = -1;
      for (const [dx, dz] of DIRS) if ("bc".includes(cell(sx + dx, sy + dz))) [fx, fz] = [dx, dz];
      m.rotation.y = Math.atan2(-fx, -fz);
      put("stool", cyl(0.2, 0.2, 0.42, 12), solid("#3a4270"), center(sx), 0.21, center(sy));
      npcs.push({ mesh: m, a: new THREE.Vector2(center(sx), center(sy)), b: new THREE.Vector2(center(sx), center(sy)), t: 0, speed: 0, still: true, phase: rand(i, 9) * 6 });
    });
    // Toplu parçaları sahneye ekle
    for (const b of batches.values()) {
      const im = new THREE.InstancedMesh(b.g, b.m, b.list.length);
      b.list.forEach((mm, i) => im.setMatrixAt(i, mm));
      if (b.colors.some(Boolean)) b.list.forEach((_, i) => im.setColorAt(i, b.colors[i] ?? white));
      im.castShadow = b.cast;
      im.receiveShadow = true;
      scene.add(im);
    }

    // Görevli (A) yalnızca Mert'in mekânında
    const aPos = findOf(MAP, "A");
    if (aPos) {
      const guard = makePerson("#232a4d", false, 4);
      guard.position.set(center(aPos.x) + 0.2, 0, center(aPos.y) - 0.15);
      guard.rotation.y = Math.PI;
      scene.add(guard);
    }
    const pPos = findOf(MAP, "P");

    /* ---------------- Mini harita ---------------- */
    const drawMini = () => {
      const cv = mini.current;
      if (!cv) return;
      const c = cv.getContext("2d")!;
      const k = 6;
      c.clearRect(0, 0, cv.width, cv.height);
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          const ch = cell(x, y);
          c.fillStyle = isWall(ch)
            ? "#232a4d"
            : ch === "N" || ch === "b"
              ? "#f6b89c"
              : ch === "K"
                ? "#f4d985"
                : ch === "T"
                  ? "#9aa3c7"
                  : ch === "Q"
                    ? "#97a9ef"
                    : ch === "R"
                      ? "#b6c3f2"
                      : ch === "g"
                        ? "#a9d68f"
                        : ch === "t"
                          ? "#4f9a5a"
                          : ch === "k"
                            ? "#f7a1bf"
                            : "chfpBxvul".includes(ch)
                              ? "#c9b08f"
                            : "#eef1fb";
          if ((ch === "G" && who !== "elif") || (ch === "M" && who === "elif" && s.boardSeen)) c.fillStyle = "#2b8a6c";
          if (ch === "P") c.fillStyle = "#e0566a";
          c.fillRect(x * k, y * k, k, k);
        }
      c.save();
      c.translate((s.x / TILE) * k, (s.z / TILE) * k);
      c.rotate(-s.heading);
      c.fillStyle = "#e0566a";
      c.beginPath();
      c.moveTo(0, 5);
      c.lineTo(3.5, -3);
      c.lineTo(-3.5, -3);
      c.fill();
      c.restore();
    };

    /* ---------------- Sesler (yalnızca işiten öğrencilerde) ---------------- */
    const hearing = who !== "elif" && who !== "zeynep";
    const amb = hearing ? schoolAmbience() : null;
    let announceTimer = 0;

    /* ---------------- Boyut ---------------- */
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    /* ---------------- Çarpışma ---------------- */
    const R = chair ? 0.42 : 0.3;
    /* Rampa korkulukları: rampanın iki yanındaki demirler duvar gibi davranır, rampaya yalnızca uçlarından girilir */
    const RAIL = 0.85;
    const railHit = (px: number, pz: number) => {
      const tx = toTile(px);
      const tz = toTile(pz);
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const x = tx + dx;
          const z = tz + dz;
          if (cell(x, z) !== "R") continue;
          const horiz = cell(x - 1, z) === "R" || cell(x + 1, z) === "R";
          const along = horiz ? px - center(x) : pz - center(z);
          const across = horiz ? pz - center(z) : px - center(x);
          if (Math.abs(along) > TILE / 2) continue;
          for (const side of [-RAIL, RAIL]) if (Math.abs(across - side) < R) return true;
        }
      return false;
    };
    const blockedAt = (px: number, pz: number) => {
      if (railHit(px, pz)) return "|";
      for (const [ox, oz] of [
        [-R, -R],
        [R, -R],
        [-R, R],
        [R, R],
      ]) {
        const ch = cell(toTile(px + ox), toTile(pz + oz));
        if (SOLID_CH.includes(ch)) return ch;
        if (chair && (ch === "T" || ch === "D")) return ch;
      }
      return null;
    };

    const fwd = new THREE.Vector3();
    const camPos = new THREE.Vector3(s.x, 4, s.z);
    let raf = 0;
    let last = performance.now();
    let bob = 0;
    let walk = 0;
    let roll = 0;
    let ambT = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const playing = phaseRef.current === "play";

      if (playing) {
        s.time += dt;
        s.msgT = Math.max(0, s.msgT - dt);
        s.lock = Math.max(0, s.lock - dt);
        s.calm = Math.max(0, s.calm - dt);
        if (!s.started) {
          s.started = true;
          if (who === "elif") {
            s.msg = engeller.anons;
            s.msgT = 5;
            s.met.add(BARRIER_NAMES.anons);
          } else if (who === "zeynep") {
            s.met.add(BARRIER_NAMES.anons);
          } else {
            // İşiten öğrenci: önce zil, ardından hoparlörden anons
            schoolBell();
            announceTimer = window.setTimeout(() => announce(engeller.anonsSesli), 2400);
            s.msg = engeller.anonsHerkes;
            s.msgT = 6;
          }
        }

        // Girdi
        const k = keys.current;
        let move = (k.has("w") || k.has("arrowup") ? 1 : 0) - (k.has("s") || k.has("arrowdown") ? 1 : 0);
        let turn = (k.has("d") || k.has("arrowright") ? 1 : 0) - (k.has("a") || k.has("arrowleft") ? 1 : 0);
        if (stick.current.active) {
          move = -stick.current.y;
          turn = stick.current.x;
        }
        if (s.lock > 0) move = turn = 0;
        s.heading -= turn * 2.4 * dt;
        const tx = toTile(s.x);
        const tz = toTile(s.z);
        const here = cell(tx, tz);
        let speed = chair ? 2.7 : 3.4;
        if (here === "T") speed *= 0.6;
        if (who === "zeynep") speed *= 0.7;
        const dx = Math.sin(s.heading) * move * speed * dt;
        const dz = Math.cos(s.heading) * move * speed * dt;

        const tryMove = (nx: number, nz: number) => {
          const b = blockedAt(nx, nz);
          if (!b) return true;
          if (b === "T" && move) say("merdiven", "merdiven");
          if (b === "D" && move) say("darKapi", "darKapi");
          return false;
        };
        let nx = s.x + dx;
        let nz = s.z + dz;
        if (!tryMove(nx, s.z)) nx = s.x;
        if (!tryMove(nx, nz)) nz = s.z;
        // Kalabalığa çarpma
        let nearCrowd = false;
        for (const n of npcs) {
          const ddx = nx - n.mesh.position.x;
          const ddz = nz - n.mesh.position.z;
          const d = Math.hypot(ddx, ddz);
          if (d < 2.4) nearCrowd = true;
          // Yalnızca öğrenciye yaklaşan hareket engellenir; uzaklaşmak her zaman serbest
          // (yoksa içinden geçen biri oyuncuyu kilitleyebiliyordu)
          if (d < R + 0.3 && d < Math.hypot(s.x - n.mesh.position.x, s.z - n.mesh.position.z)) {
            nx = s.x;
            nz = s.z;
          }
        }
        const moved = Math.hypot(nx - s.x, nz - s.z);
        s.x = nx;
        s.z = nz;
        s.y = !chair && cell(toTile(s.x), toTile(s.z)) === "T" ? stairHeight(MAP, s.x, s.z) : 0;
        bob += moved * 3.2;
        roll -= (moved / 0.3) * Math.sign(move || 1);
        walk += ((moved > 0.001 ? 1 : 0) - walk) * Math.min(1, dt * 10);

        const cur = cell(toTile(s.x), toTile(s.z));

        // Öğrenciye özel kurallar
        if (who === "can") {
          // Kriz anında (kilit) ve hemen sonrasındaki kısa sakinlik süresinde kaygı artmaz, iner.
          // Önceden kilit sürerken gürültü/kalabalık barı tekrar 100'e çıkarıyor, kilit bitince
          // hemen yeni kriz başlıyordu: oyuncu hiç kıpırdayamıyor ve bar hiç inmiyordu.
          if (s.lock > 0) s.stress -= 12 * dt;
          else if (s.calm > 0) s.stress -= 6 * dt;
          else if (cur === "N") {
            s.stress += 30 * dt;
            say("gurultu", "gurultu");
          } else if (nearCrowd) {
            s.stress += 9 * dt;
            if (s.stress > 30) say("kalabalik", "kalabalik");
          } else if (cur === "Q") {
            s.stress -= 45 * dt;
            say("sessizKose");
          } else s.stress -= 3 * dt;
          s.stress = Math.max(0, Math.min(100, s.stress));
          if (s.stress >= 100 && s.lock <= 0) {
            s.lock = 4;
            s.calm = 7; // 4 sn kriz + 3 sn uzaklaşma süresi
            s.msg = engeller.kaygiDoldu;
            s.msgT = 4;
            s.met.add(BARRIER_NAMES.kaygi);
            sfx.wrong();
          }
        }
        if (who === "zeynep") {
          s.tactile = cur === "K";
          s.vibT -= dt;
          if (s.tactile && s.vibT <= 0) {
            s.vibT = 0.7;
            if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(35);
          }
          if (!s.tactile && move) s.met.add(BARRIER_NAMES.karanlik);
        }
        if (who === "elif" && !s.boardSeen && cur === "G") say("sinifBos");
        if (who === "elif" && !s.boardSeen && pPos) {
          const p = pPos;
          if (Math.hypot(s.x - center(p.x), s.z - center(p.y)) < 2.4) {
            s.boardSeen = true;
            s.msg = engeller.pano;
            s.msgT = 5;
            sfx.power();
          }
        }
        const nearGuard = !!aPos && Math.hypot(s.x - center(aPos.x), s.z - center(aPos.y)) < 2.6;
        if (who === "mert" && !s.aacOk && (nearGuard || cur === "G")) {
          s.msg = engeller.gorevliSoru;
          s.msgT = 999;
          s.met.add(BARRIER_NAMES.gorevli);
          setPhase("aac");
        } else if (who !== "mert" && nearGuard) say("gorevliKonusan");

        // Hedef
        const goal = who === "elif" ? (s.boardSeen ? "M" : "") : "G";
        if (goal && cur === goal && (who !== "mert" || s.aacOk)) {
          finish();
        }
      }

      // NPC hareketi: yürüyenler kol ve bacak sallar, oturanlar hafifçe kıpırdar
      for (const n of npcs) {
        if (n.still) {
          n.phase += dt;
          n.mesh.position.set(n.a.x, -0.17 + Math.sin(n.phase * 1.3) * 0.01, n.a.y);
          for (const c of n.mesh.children) if (c.name === "armL" || c.name === "armR") c.rotation.x = -0.9 + Math.sin(n.phase * 2 + (c.name === "armL" ? 0 : 1.5)) * 0.15;
          continue;
        }
        const px = n.mesh.position.x;
        const pz = n.mesh.position.z;
        if (playing) n.t += dt * n.speed;
        const p = (Math.sin(n.t * Math.PI * 2) + 1) / 2;
        const x = n.a.x + (n.b.x - n.a.x) * p;
        const z = n.a.y + (n.b.y - n.a.y) * p;
        const step = Math.hypot(x - px, z - pz);
        if (step > 0.0005) n.mesh.rotation.y = Math.atan2(-(x - px), -(z - pz));
        n.phase += step * 3.2;
        n.mesh.position.set(x, Math.abs(Math.sin(n.phase)) * 0.035, z);
        animatePerson(n.mesh, n.phase, Math.min(1, step / (dt * 0.8 + 1e-4)));
      }

      // Okul uğultusu: kalabalığa ve kantine yaklaştıkça artar
      ambT -= dt;
      if (amb && ambT <= 0) {
        ambT = 0.2;
        if (!playing) amb.level(0);
        else {
          let crowd = 0;
          for (const n of npcs) if (Math.hypot(s.x - n.mesh.position.x, s.z - n.mesh.position.z) < 6) crowd++;
          const here = cell(toTile(s.x), toTile(s.z));
          amb.level((V.outdoor ? 0.12 : 0.22) + Math.min(0.5, crowd * 0.07) + (here === "N" ? 0.35 : 0) - (here === "Q" ? 0.25 : 0) + (who === "can" ? s.stress / 300 : 0));
        }
      }

      // Oyuncu ve kamera
      animatePerson(player, bob, walk, chair ? roll : undefined);
      player.position.set(s.x, s.y + (chair ? 0 : Math.abs(Math.sin(bob)) * 0.05 * walk), s.z);
      player.rotation.y = s.heading + Math.PI;
      fwd.set(Math.sin(s.heading), 0, Math.cos(s.heading));
      // Kamera duvarın içine ya da arkasına geçmesin: arkadaki ilk duvarda dur
      let back = dark ? 2.2 : 3.4;
      for (let d = 0.3; d <= back; d += 0.15)
        if (isWall(cell(toTile(s.x - fwd.x * d), toTile(s.z - fwd.z * d)))) {
          back = Math.max(0.8, d - 0.25);
          break;
        }
      const lift = Math.max(0, 2 - back) * 0.6;
      const target = new THREE.Vector3(s.x - fwd.x * back, s.y + (dark ? 2.2 : 3.3) + lift, s.z - fwd.z * back);
      camPos.lerp(target, Math.min(1, dt * 6));
      camera.position.copy(camPos);
      camera.lookAt(s.x + fwd.x * 2, s.y + 0.9, s.z + fwd.z * 2);
      if (who === "can" && s.stress > 60) {
        const j = ((s.stress - 60) / 40) * 0.04;
        camera.position.x += (Math.random() - 0.5) * j;
        camera.position.y += (Math.random() - 0.5) * j;
      }
      scene.traverse((o) => {
        if (o.name === "pad") o.rotation.z += dt;
      });

      renderer.render(scene, camera);
      if (who !== "zeynep") drawMini();

      s.hudT -= dt;
      if (s.hudT <= 0) {
        s.hudT = 0.1;
        const objective = who === "elif" ? (s.boardSeen ? genel.hedefMuzik : genel.hedefBilinmiyor) : genel.hedefSinif;
        setHud({ time: s.time, stress: s.stress, tactile: s.tactile, objective, msg: s.msgT > 0 ? s.msg : "", locked: s.lock > 0 });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      clearTimeout(announceTimer);
      amb?.stop();
      stopAnnouncement();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry?.dispose();
          const mm = m.material;
          if (Array.isArray(mm)) mm.forEach((x) => x.dispose());
          else mm?.dispose();
        }
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  const prof = ogrenciler[who];
  const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const inGame = phase === "play" || phase === "paused" || phase === "aac";

  return (
    <div className="space-y-4">
      <GameFrame aspect="16/9" canPause={phase === "play" || phase === "paused"} paused={phase === "paused"} onPause={() => setPhase(phase === "play" ? "paused" : "play")}>
        <div ref={mount} className="absolute inset-0 bg-navy-950" />
        {inGame && (
          <>
            {/* Üst bilgi */}
            <div className="pointer-events-none absolute left-2 top-2 z-10 max-w-[60%] space-y-1.5 sm:left-3 sm:top-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-navy-950/70 px-3 py-1 text-xs font-semibold text-white sm:text-sm">
                <span className="size-2.5 rounded-full" style={{ background: prof.renk }} />
                {prof.ad} · {fmt(hud.time)}
              </div>
              <p className="rounded-xl bg-navy-950/70 px-3 py-1.5 text-xs text-white sm:text-sm">{hud.objective}</p>
              {who === "can" && (
                <div className="w-40 rounded-xl bg-navy-950/70 px-3 py-1.5 sm:w-52">
                  <p className="text-[11px] font-semibold text-white">Kaygı</p>
                  <div className="mt-1 h-2 rounded-full bg-white/20">
                    <div
                      className="h-2 rounded-full transition-[width]"
                      style={{ width: `${hud.stress}%`, background: hud.stress > 70 ? "#e0566a" : hud.stress > 40 ? "#f4d985" : "#93d3be" }}
                    />
                  </div>
                </div>
              )}
              {(who === "elif" || who === "zeynep") && (
                <p className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950/70 px-3 py-1.5 text-xs text-white/80 sm:text-sm">
                  <VolumeX className="size-4" strokeWidth={1.75} aria-hidden />
                  {engeller.duyamiyorsun}
                </p>
              )}
              {who === "zeynep" && (
                <p className={`rounded-xl px-3 py-1.5 text-xs font-semibold sm:text-sm ${hud.tactile ? "bg-butter text-navy-900" : "bg-navy-950/70 text-white/60"}`}>
                  <Hand className="mr-1.5 inline size-4 align-[-3px]" strokeWidth={1.75} aria-hidden />
                  {hud.tactile ? engeller.kabartma : "…"}
                </p>
              )}
            </div>
            {who !== "zeynep" && (
              <canvas
                ref={mini}
                width={VENUES[who].map[0].length * 6}
                height={VENUES[who].map.length * 6}
                className="pointer-events-none absolute right-3 top-16 z-10 w-24 rounded-lg opacity-90 ring-2 ring-white/40 sm:w-36"
                style={{ filter: who === "ali" ? "blur(1.2px)" : undefined }}
              />
            )}
            {hud.msg && (
              <p className="pointer-events-none absolute inset-x-0 bottom-[34%] z-10 mx-auto w-fit max-w-[90%] rounded-2xl bg-navy-950/80 px-4 py-2 text-center text-sm font-semibold text-white sm:text-base">
                {hud.msg}
              </p>
            )}
            {touch && phase === "play" && <Joystick out={stick} side="left" label="Yürü ve dön" />}
          </>
        )}
        {phase === "menu" && (
          <Screen>
            <p className="text-sm font-semibold text-blue-300">{genel.altBaslik}</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">{genel.baslik}</h2>
            <p className="max-w-lg text-blue-100/90">{genel.aciklama}</p>
            <div className="grid w-full max-w-3xl grid-cols-2 gap-2 sm:grid-cols-5">
              {(Object.keys(ogrenciler) as OgrenciKodu[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  data-game-action
                  onClick={() => begin(k)}
                  className="rounded-2xl bg-white/10 p-3 text-left ring-1 ring-white/20 transition hover:bg-white/20"
                >
                  <span className="grid size-9 place-items-center rounded-full text-lg font-semibold" style={{ background: ogrenciler[k].renk }}>
                    {ogrenciler[k].ad[0]}
                  </span>
                  <span className="mt-2 block font-semibold">
                    {ogrenciler[k].ad} {completed[k] !== undefined && <Check className="inline size-4 text-mint" strokeWidth={2} aria-label="Tamamlandı" />}
                  </span>
                  <span className="block text-xs text-blue-100/80">{ogrenciler[k].durum}</span>
                  <span className="mt-1 block text-xs text-blue-100/60">{ogrenciler[k].mekan}</span>
                </button>
              ))}
            </div>
          </Screen>
        )}
        {phase === "brief" && (
          <Screen>
            <span className="grid size-16 place-items-center rounded-full text-3xl font-semibold" style={{ background: prof.renk }}>
              {prof.ad[0]}
            </span>
            <h2 className="text-3xl font-semibold">{prof.ad}</h2>
            <p className="text-blue-200">
              {prof.durum} · {prof.mekan}
            </p>
            <p className="max-w-lg text-blue-100/90">{prof.tanitim}</p>
            <ul className="grid max-w-xl gap-1.5 text-left text-sm">
              {prof.kurallar.map((r) => (
                <li key={r} className="rounded-xl bg-white/10 px-3 py-2">
                  {r}
                </li>
              ))}
            </ul>
            <p className="inline-flex items-center gap-2 text-sm text-blue-100/80">
              {who === "elif" || who === "zeynep" ? <VolumeX className="size-4" strokeWidth={1.75} aria-hidden /> : <Volume2 className="size-4" strokeWidth={1.75} aria-hidden />}
              {who === "elif" || who === "zeynep" ? genel.sessiz : genel.sesIpucu}
            </p>
            <p className="text-sm text-blue-100/70">{touch ? genel.kontrolMobil : genel.kontrolPc}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <BigButton onClick={startRun}>Başla</BigButton>
              <BigButton tone="ghost" onClick={() => setPhase("menu")}>
                Geri
              </BigButton>
            </div>
          </Screen>
        )}
        {phase === "paused" && (
          <Screen>
            <h2 className="text-3xl font-semibold">Duraklatıldı</h2>
            <div className="flex gap-3">
              <BigButton onClick={() => setPhase("play")}>Devam et</BigButton>
              <BigButton tone="ghost" onClick={() => setPhase("menu")}>
                Öğrenci seç
              </BigButton>
            </div>
          </Screen>
        )}
        {phase === "aac" && (
          <Screen>
            <p className="text-sm font-semibold text-blue-300">İletişim panon</p>
            <h2 className="text-2xl font-semibold">{engeller.gorevliSoru}</h2>
            <p className="text-blue-100/80">Konuşamıyorsun. Panodan bir sembole dokun.</p>
            {hud.msg === engeller.gorevliAnlamadi && <p className="font-semibold text-peach">{engeller.gorevliAnlamadi}</p>}
            <div className="grid grid-cols-3 gap-2">
              {iletisimPanosu.map((p) => (
                <button key={p.ad} type="button" onClick={() => chooseAac(p.dogru)} className="rounded-2xl bg-white px-3 py-2 text-navy-900 transition">
                  <span className="block text-3xl">{p.simge}</span>
                  <span className="text-sm font-semibold">{p.ad}</span>
                </button>
              ))}
            </div>
          </Screen>
        )}
        {phase === "done" && (
          <Screen>
            <p className="text-sm font-semibold text-mint">{genel.bitti}</p>
            <h2 className="text-3xl font-semibold">
              {prof.ad} · {genel.sure} {fmt(result.time)}
            </h2>
            <div className="grid w-full max-w-2xl gap-3 text-left sm:grid-cols-2">
              <div className="rounded-2xl bg-accent/25 p-3">
                <p className="text-xs font-semibold text-peach">{genel.karsilasilan}</p>
                {result.met.length ? (
                  <ul className="mt-1 list-inside list-disc text-sm">
                    {result.met.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm">{genel.hicEngelYok}</p>
                )}
              </div>
              <div className="rounded-2xl bg-success/25 p-3">
                <p className="text-xs font-semibold text-mint">{genel.neKaldirir}</p>
                <ul className="mt-1 list-inside list-disc text-sm">
                  {prof.cozumler.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <BigButton onClick={() => setPhase("menu")}>{genel.baskaOgrenci}</BigButton>
              <BigButton tone="ghost" onClick={startRun}>
                {genel.tekrar}
              </BigButton>
            </div>
          </Screen>
        )}
      </GameFrame>
    </div>
  );
}
