"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { engeller, genel, iletisimPanosu, ogrenciler, type OgrenciKodu } from "@/data/oyunlar/empati";
import { sfx } from "@/lib/sfx";
import { BigButton, GameFrame, Joystick, Screen, useIsTouch, useKeys } from "./engine";

/*
 * Harita (her karakter 2 m × 2 m'lik bir kare):
 *  # duvar  . zemin  S başlangıç  G sınıf  M müzik odası  A görevli
 *  D dar kapı  T merdiven  R rampa  K kabartmalı yol  N yemekhane (gürültü)
 *  b yemek masası  B bisiklet / koli  Q sessiz köşe  P resimli pano
 */
const MAP = [
  "######################",
  "#.....#..TTT.#...GK..#",
  "#.S...D..TTT.....AK..#",
  "#.K...#..TTT.#....K..#",
  "#.KP..#..TTT.#....K..#",
  "#.K...############R###",
  "#.K.....NNNNN.....K..#",
  "#.K..B..NbNbN.....K..#",
  "#.K.....NNNNN.....K.Q#",
  "#.KKKKKKKKKKKKKKKKK..#",
  "#...B.....B.....B....#",
  "#..................M.#",
  "######################",
];
const TILE = 2;
const COLS = MAP[0].length;
const ROWS = MAP.length;
const cell = (tx: number, ty: number) => (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS ? "#" : MAP[ty][tx]);
const toTile = (v: number) => Math.floor(v / TILE);
const center = (t: number) => (t + 0.5) * TILE;
const find = (ch: string) => {
  for (let y = 0; y < ROWS; y++) {
    const x = MAP[y].indexOf(ch);
    if (x >= 0) return { x, y };
  }
  return { x: 1, y: 1 };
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
type Npc = { mesh: THREE.Group; a: THREE.Vector2; b: THREE.Vector2; t: number; speed: number; still?: boolean };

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

function makePerson(color: string, wheelchair: boolean) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#f2c7a5", roughness: 0.8 });
  const cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: "#232a4d", roughness: 0.6 });
  if (wheelchair) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.6), dark);
    seat.position.y = 0.5;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.6, 0.08), dark);
    back.position.set(0, 0.8, 0.3);
    g.add(back);
    for (const sx of [-0.36, 0.36]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 24), new THREE.MeshStandardMaterial({ color: "#9aa3c7", metalness: 0.4, roughness: 0.4 }));
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(sx, 0.32, 0.08);
      g.add(wheel);
    }
    for (const sx of [-0.25, 0.25]) {
      const small = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), dark);
      small.position.set(sx, 0.07, -0.3);
      g.add(small);
    }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.6, 14), cloth);
    body.position.set(0, 0.85, 0.08);
    g.add(body);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.45), dark);
    legs.position.set(0, 0.6, -0.2);
    g.add(legs);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), skin);
    head.position.set(0, 1.32, 0.08);
    g.add(head);
  } else {
    for (const sx of [-0.11, 0.11]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 10), dark);
      leg.position.set(sx, 0.3, 0);
      leg.name = "leg";
      g.add(leg);
    }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.65, 14), cloth);
    body.position.y = 0.92;
    g.add(body);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.16), new THREE.MeshStandardMaterial({ color: "#e0566a" }));
    bag.position.set(0, 0.95, 0.27);
    g.add(bag);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), skin);
    head.position.y = 1.43;
    g.add(head);
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return g;
}

/* Merdiven tepesi: T karelerinde batıdan doğuya çıkıp inen yükseklik */
function stairHeight(x: number) {
  const tx = x / TILE;
  if (tx < 9 || tx >= 12) return 0;
  if (tx < 10) return (tx - 9) * 0.7;
  if (tx < 11) return 0.7;
  return (12 - tx) * 0.7;
}

/* ------------------------------------------------------------------ */
export function EmpathySim() {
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
    const start = find("S");
    Object.assign(s, {
      x: center(start.x),
      z: center(start.y),
      y: 0,
      heading: Math.PI / 2, // doğuya bak
      time: 0,
      stress: 0,
      lock: 0,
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

    const scene = new THREE.Scene();
    const bg = dark ? "#05060c" : "#dfe6fb";
    scene.background = new THREE.Color(bg);
    scene.fog = dark ? new THREE.Fog(bg, 1.6, 5.6) : who === "ali" ? new THREE.Fog(bg, 3, 13) : new THREE.Fog(bg, 18, 46);

    const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 120);
    scene.add(new THREE.HemisphereLight("#ffffff", "#b8c2e8", dark ? 0.25 : 1.1));
    const sun = new THREE.DirectionalLight("#ffffff", dark ? 0.2 : 1.4);
    sun.position.set(20, 30, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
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

    // Zemin ve duvarlar
    const tileGeo = geo(new THREE.PlaneGeometry(TILE, TILE));
    const floorMats: Record<string, THREE.Material> = {
      ".": mat("#eef1fb"),
      N: mat("#f8d9c8"),
      Q: mat("#cfdcff"),
      R: mat("#c9d3f5"),
      T: mat("#e4e9fc"),
      tile2: mat("#e6eafa"),
    };
    const tTex = tactileTexture();
    disposables.push(tTex);
    const tactileMat = mat("#ffffff", { map: tTex, emissive: new THREE.Color(dark ? "#6b5a1c" : "#000000") });
    const wallGeo = geo(new THREE.BoxGeometry(TILE, 2.4, TILE));
    const wallMat = mat("#c3cbea");
    const wallTopMat = mat("#a9b4e0");
    let wallCount = 0;
    for (const row of MAP) for (const ch of row) if (ch === "#") wallCount++;
    const walls = new THREE.InstancedMesh(wallGeo, [wallMat, wallMat, wallTopMat, wallMat, wallMat, wallMat], wallCount);
    walls.castShadow = true;
    walls.receiveShadow = true;
    let wi = 0;
    const m4 = new THREE.Matrix4();
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const ch = cell(x, y);
        const cx = center(x);
        const cz = center(y);
        if (ch === "#") {
          m4.makeTranslation(cx, 1.2, cz);
          walls.setMatrixAt(wi++, m4);
          continue;
        }
        const fm = ch === "K" ? tactileMat : floorMats[ch] ?? ((x + y) % 2 ? floorMats["."] : floorMats.tile2);
        const f = new THREE.Mesh(tileGeo, fm);
        f.rotation.x = -Math.PI / 2;
        f.receiveShadow = true;
        add(f, cx, 0, cz);

        if (ch === "T") {
          // Basamaklar
          const h = x === 10 ? 0.7 : 0.05;
          const step = new THREE.Mesh(geo(new THREE.BoxGeometry(TILE, Math.max(0.05, h), TILE)), mat("#d5dbf3"));
          step.castShadow = step.receiveShadow = true;
          add(step, cx, Math.max(0.05, h) / 2, cz);
          for (let i = 0; i < 4; i++) {
            const sx = x === 9 ? cx - TILE / 2 + (i + 0.5) * (TILE / 4) : x === 11 ? cx + TILE / 2 - (i + 0.5) * (TILE / 4) : -1;
            if (sx < 0) continue;
            const sh = (i + 1) * 0.175;
            const s = new THREE.Mesh(geo(new THREE.BoxGeometry(TILE / 4, sh, TILE)), mat(i % 2 ? "#cdd4f0" : "#dde2f6"));
            s.castShadow = s.receiveShadow = true;
            add(s, sx, sh / 2, cz);
          }
        }
        if (ch === "D") {
          // Dar kapı: iki kalın kanat arasında 70 cm boşluk
          for (const sz of [-0.62, 0.62]) {
            const post = new THREE.Mesh(geo(new THREE.BoxGeometry(TILE * 0.9, 2.4, 0.6)), wallMat);
            post.castShadow = true;
            add(post, cx, 1.2, cz + sz);
          }
          const lintel = new THREE.Mesh(geo(new THREE.BoxGeometry(TILE * 0.9, 0.3, 2)), wallTopMat);
          add(lintel, cx, 2.25, cz);
        }
        if (ch === "R") {
          const ramp = new THREE.Mesh(geo(new THREE.BoxGeometry(TILE * 0.95, 0.08, TILE)), mat("#b6c3f2"));
          ramp.rotation.x = 0.08;
          add(ramp, cx, 0.06, cz);
          for (const sx of [-0.85, 0.85]) {
            const rail = new THREE.Mesh(geo(new THREE.BoxGeometry(0.06, 0.06, TILE)), mat("#4c63c9"));
            add(rail, cx + sx, 0.9, cz);
            for (const pz of [-0.8, 0.8]) add(new THREE.Mesh(geo(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8)), mat("#4c63c9")), cx + sx, 0.45, cz + pz);
          }
          const sign = new THREE.Mesh(geo(new THREE.PlaneGeometry(1.2, 0.45)), mat("#ffffff", { map: labelTexture("♿ RAMPA", "#4c63c9", "#ffffff") }));
          add(sign, cx, 2.1, cz + 1.02).rotation.y = Math.PI;
        }
        if (ch === "B") {
          // Koli yığını ya da bisiklet
          if ((x + y) % 2) {
            for (const [ox, oy, oz] of [
              [-0.4, 0.35, 0],
              [0.35, 0.35, 0.2],
              [0, 1.0, 0.05],
            ]) {
              const bx = new THREE.Mesh(geo(new THREE.BoxGeometry(0.7, 0.7, 0.7)), mat("#d9a77c"));
              bx.castShadow = true;
              bx.rotation.y = ox;
              add(bx, cx + ox, oy, cz + oz);
            }
          } else {
            const frame = new THREE.Group();
            for (const sx of [-0.55, 0.55]) {
              const wh = new THREE.Mesh(geo(new THREE.TorusGeometry(0.35, 0.05, 8, 20)), mat("#232a4d"));
              wh.position.set(sx, 0.38, 0);
              frame.add(wh);
            }
            const bar = new THREE.Mesh(geo(new THREE.BoxGeometry(1.2, 0.06, 0.06)), mat("#e0566a"));
            bar.position.y = 0.65;
            frame.add(bar);
            frame.rotation.y = 0.5;
            add(frame, cx, 0, cz);
          }
        }
        if (ch === "b") {
          const table = new THREE.Mesh(geo(new THREE.BoxGeometry(1.6, 0.08, 1.2)), mat("#f0a35e"));
          table.castShadow = true;
          add(table, cx, 0.75, cz);
          for (const [lx, lz] of [
            [-0.7, -0.5],
            [0.7, -0.5],
            [-0.7, 0.5],
            [0.7, 0.5],
          ])
            add(new THREE.Mesh(geo(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 6)), mat("#232a4d")), cx + lx, 0.37, cz + lz);
        }
        if (ch === "Q") {
          const bean = new THREE.Mesh(geo(new THREE.SphereGeometry(0.55, 18, 14)), mat("#97a9ef"));
          bean.scale.y = 0.6;
          add(bean, cx + 0.3, 0.3, cz + 0.3);
          const plant = new THREE.Mesh(geo(new THREE.ConeGeometry(0.3, 0.9, 10)), mat("#2b8a6c"));
          add(plant, cx + 0.6, 0.45, cz - 0.6);
        }
        if (ch === "P") {
          const tex = boardTexture();
          disposables.push(tex);
          const board = new THREE.Mesh(geo(new THREE.BoxGeometry(1.7, 1.25, 0.08)), [mat("#232a4d"), mat("#232a4d"), mat("#232a4d"), mat("#232a4d"), mat("#ffffff", { map: tex }), mat("#232a4d")]);
          board.castShadow = true;
          add(board, cx, 1.35, cz);
          for (const sx of [-0.7, 0.7]) add(new THREE.Mesh(geo(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8)), mat("#232a4d")), cx + sx, 0.4, cz);
        }
        if (ch === "G" || ch === "M") {
          // Kapı: arka duvarda, tabelalı ve ışıklı
          const isG = ch === "G";
          const dz = isG ? cz - TILE / 2 + 0.06 : cz + TILE / 2 - 0.06;
          const door = new THREE.Mesh(geo(new THREE.BoxGeometry(1.1, 2.0, 0.1)), mat(isG ? "#2b8a6c" : "#8b74d6"));
          add(door, cx, 1.0, dz);
          const sign = new THREE.Mesh(
            geo(new THREE.PlaneGeometry(1.3, 0.45)),
            mat("#ffffff", { map: labelTexture(isG ? "SINIF 4-A" : "♪ MÜZİK", isG ? "#2b8a6c" : "#8b74d6", "#ffffff"), emissive: new THREE.Color("#222222") }),
          );
          const sg = add(sign, cx, 2.25, dz + (isG ? 0.08 : -0.08));
          if (!isG) sg.rotation.y = Math.PI;
          const glow = new THREE.PointLight(isG ? "#93d3be" : "#c3b4ef", dark ? 0.6 : 2.2, 6);
          add(glow, cx, 1.6, cz);
          const pad = new THREE.Mesh(geo(new THREE.RingGeometry(0.5, 0.75, 32)), mat(isG ? "#93d3be" : "#c3b4ef", { emissive: new THREE.Color(isG ? "#2b8a6c" : "#6a55b8"), side: THREE.DoubleSide }));
          pad.rotation.x = -Math.PI / 2;
          pad.name = "pad";
          add(pad, cx, 0.02, cz);
        }
        if (ch === "S") {
          const mat2 = mat("#ffffff", { map: labelTexture("GİRİŞ", "#4c63c9", "#ffffff") });
          const sign = new THREE.Mesh(geo(new THREE.PlaneGeometry(1.2, 0.45)), mat2);
          add(sign, cx - TILE / 2 + 0.05, 2.1, cz).rotation.y = Math.PI / 2;
        }
      }
    walls.instanceMatrix.needsUpdate = true;
    scene.add(walls);

    // Yemekhane tabelası
    const cafe = new THREE.Mesh(geo(new THREE.PlaneGeometry(2.4, 0.6)), mat("#ffffff", { map: labelTexture("YEMEKHANE", "#f0a35e", "#ffffff", 320, 80, 40) }));
    add(cafe, center(10), 2.3, center(5) + 1.02);

    // Oyuncu
    const player = makePerson(prof.renk, chair);
    scene.add(player);
    const s = st.current;

    // Kalabalık: yürüyen ve oturan öğrenciler
    const npcs: Npc[] = [];
    const npcColors = ["#f6b89c", "#93d3be", "#c3b4ef", "#97a9ef", "#f4d985"];
    const addNpc = (ax: number, ay: number, bx: number, by: number, speed: number, still = false) => {
      const m = makePerson(npcColors[npcs.length % npcColors.length], false);
      scene.add(m);
      npcs.push({ mesh: m, a: new THREE.Vector2(center(ax), center(ay)), b: new THREE.Vector2(center(bx), center(by)), t: Math.random(), speed, still });
    };
    addNpc(4, 1, 4, 4, 0.12);
    addNpc(2, 11, 17, 11, 0.05);
    addNpc(14, 10, 14, 6, 0.09);
    addNpc(15, 1, 15, 4, 0.1);
    addNpc(7, 8, 7, 6, 0.1);
    for (const [ax, ay] of [
      [9, 6],
      [11, 6],
      [9, 8],
      [11, 8],
      [12, 7],
    ])
      addNpc(ax, ay, ax, ay, 0, true);

    // Görevli (A)
    const aPos = find("A");
    const guard = makePerson("#232a4d", false);
    guard.position.set(center(aPos.x) - 0.7, 0, center(aPos.y) - 0.5);
    scene.add(guard);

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
          c.fillStyle =
            ch === "#" ? "#232a4d" : ch === "N" || ch === "b" ? "#f6b89c" : ch === "K" ? "#f4d985" : ch === "T" ? "#9aa3c7" : ch === "Q" ? "#97a9ef" : ch === "B" ? "#d9a77c" : "#eef1fb";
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
    const blockedAt = (px: number, pz: number) => {
      for (const [ox, oz] of [
        [-R, -R],
        [R, -R],
        [-R, R],
        [R, R],
      ]) {
        const ch = cell(toTile(px + ox), toTile(pz + oz));
        if (ch === "#" || ch === "B" || ch === "b" || ch === "P") return ch;
        if (chair && (ch === "T" || ch === "D")) return ch;
      }
      return null;
    };

    const fwd = new THREE.Vector3();
    const camPos = new THREE.Vector3(s.x, 4, s.z);
    let raf = 0;
    let last = performance.now();
    let bob = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const playing = phaseRef.current === "play";

      if (playing) {
        s.time += dt;
        s.msgT = Math.max(0, s.msgT - dt);
        s.lock = Math.max(0, s.lock - dt);
        if (!s.started) {
          s.started = true;
          if (who === "elif") {
            s.msg = engeller.anons;
            s.msgT = 5;
            s.met.add(BARRIER_NAMES.anons);
          } else if (who === "zeynep") {
            s.met.add(BARRIER_NAMES.anons);
          } else {
            s.msg = engeller.anonsHerkes;
            s.msgT = 3;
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
          if (d < R + 0.3) {
            nx = s.x;
            nz = s.z;
          }
        }
        s.x = nx;
        s.z = nz;
        s.y = !chair && cell(toTile(s.x), toTile(s.z)) === "T" ? stairHeight(s.x) : 0;
        if (move) bob += dt * 10;

        const cur = cell(toTile(s.x), toTile(s.z));

        // Öğrenciye özel kurallar
        if (who === "can") {
          if (cur === "N") {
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
            s.stress = 65;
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
            navigator.vibrate?.(35);
          }
          if (!s.tactile && move) s.met.add(BARRIER_NAMES.karanlik);
        }
        if (who === "elif" && !s.boardSeen) {
          const p = find("P");
          if (Math.hypot(s.x - center(p.x), s.z - center(p.y)) < 2.4) {
            s.boardSeen = true;
            s.msg = engeller.pano;
            s.msgT = 5;
            sfx.power();
          }
        }
        const nearGuard = Math.hypot(s.x - center(aPos.x), s.z - center(aPos.y)) < 2.6;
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

      // NPC hareketi
      for (const n of npcs) {
        if (n.still) {
          n.mesh.position.set(n.a.x, 0, n.a.y);
          n.mesh.rotation.y = Math.atan2(center(10) - n.a.x, center(7) - n.a.y);
          continue;
        }
        if (playing) n.t += dt * n.speed;
        const p = (Math.sin(n.t * Math.PI * 2) + 1) / 2;
        const x = n.a.x + (n.b.x - n.a.x) * p;
        const z = n.a.y + (n.b.y - n.a.y) * p;
        const dir = Math.cos(n.t * Math.PI * 2) >= 0 ? 1 : -1;
        n.mesh.rotation.y = Math.atan2((n.b.x - n.a.x) * dir, (n.b.y - n.a.y) * dir);
        n.mesh.position.set(x, Math.abs(Math.sin(n.t * 40)) * 0.04, z);
      }

      // Oyuncu ve kamera
      player.position.set(s.x, s.y + (chair ? 0 : Math.abs(Math.sin(bob)) * 0.05), s.z);
      player.rotation.y = s.heading + Math.PI;
      fwd.set(Math.sin(s.heading), 0, Math.cos(s.heading));
      const back = dark ? 2.2 : 3.4;
      const target = new THREE.Vector3(s.x - fwd.x * back, s.y + (dark ? 2.2 : 3.3), s.z - fwd.z * back);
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
              <div className="inline-flex items-center gap-2 rounded-full bg-navy-950/70 px-3 py-1 text-xs font-bold text-white sm:text-sm">
                <span className="size-2.5 rounded-full" style={{ background: prof.renk }} />
                {prof.ad} · {fmt(hud.time)}
              </div>
              <p className="rounded-xl bg-navy-950/70 px-3 py-1.5 text-xs text-white sm:text-sm">{hud.objective}</p>
              {who === "can" && (
                <div className="w-40 rounded-xl bg-navy-950/70 px-3 py-1.5 sm:w-52">
                  <p className="text-[11px] font-bold text-white">Kaygı</p>
                  <div className="mt-1 h-2 rounded-full bg-white/20">
                    <div
                      className="h-2 rounded-full transition-[width]"
                      style={{ width: `${hud.stress}%`, background: hud.stress > 70 ? "#e0566a" : hud.stress > 40 ? "#f4d985" : "#93d3be" }}
                    />
                  </div>
                </div>
              )}
              {who === "zeynep" && (
                <p className={`rounded-xl px-3 py-1.5 text-xs font-bold sm:text-sm ${hud.tactile ? "bg-butter text-navy-900" : "bg-navy-950/70 text-white/60"}`}>
                  {hud.tactile ? `✋ ${engeller.kabartma}` : "✋ …"}
                </p>
              )}
            </div>
            {who !== "zeynep" && (
              <canvas
                ref={mini}
                width={COLS * 6}
                height={ROWS * 6}
                className="pointer-events-none absolute right-3 top-16 z-10 w-24 rounded-lg opacity-90 ring-2 ring-white/40 sm:w-36"
                style={{ filter: who === "ali" ? "blur(1.2px)" : undefined }}
              />
            )}
            {hud.msg && (
              <p className="pointer-events-none absolute inset-x-0 bottom-[34%] z-10 mx-auto w-fit max-w-[90%] rounded-2xl bg-navy-950/80 px-4 py-2 text-center text-sm font-bold text-white sm:text-base">
                {hud.msg}
              </p>
            )}
            {touch && phase === "play" && <Joystick out={stick} side="left" label="Yürü ve dön" />}
          </>
        )}
        {phase === "menu" && (
          <Screen>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">{genel.altBaslik}</p>
            <h2 className="text-3xl font-bold sm:text-4xl">{genel.baslik}</h2>
            <p className="max-w-lg text-blue-100/90">{genel.aciklama}</p>
            <div className="grid w-full max-w-3xl grid-cols-2 gap-2 sm:grid-cols-5">
              {(Object.keys(ogrenciler) as OgrenciKodu[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => begin(k)}
                  className="rounded-2xl bg-white/10 p-3 text-left ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:bg-white/20"
                >
                  <span className="grid size-9 place-items-center rounded-full text-lg font-bold" style={{ background: ogrenciler[k].renk }}>
                    {ogrenciler[k].ad[0]}
                  </span>
                  <span className="mt-2 block font-bold">
                    {ogrenciler[k].ad} {completed[k] !== undefined && <span className="text-mint">✓</span>}
                  </span>
                  <span className="block text-xs text-blue-100/80">{ogrenciler[k].durum}</span>
                </button>
              ))}
            </div>
          </Screen>
        )}
        {phase === "brief" && (
          <Screen>
            <span className="grid size-16 place-items-center rounded-full text-3xl font-bold" style={{ background: prof.renk }}>
              {prof.ad[0]}
            </span>
            <h2 className="text-3xl font-bold">{prof.ad}</h2>
            <p className="text-blue-200">{prof.durum}</p>
            <p className="max-w-lg text-blue-100/90">{prof.tanitim}</p>
            <ul className="grid max-w-xl gap-1.5 text-left text-sm">
              {prof.kurallar.map((r) => (
                <li key={r} className="rounded-xl bg-white/10 px-3 py-2">
                  {r}
                </li>
              ))}
            </ul>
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
            <h2 className="text-3xl font-bold">Duraklatıldı</h2>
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
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">İletişim panon</p>
            <h2 className="text-2xl font-bold">{engeller.gorevliSoru}</h2>
            <p className="text-blue-100/80">Konuşamıyorsun. Panodan bir sembole dokun.</p>
            {hud.msg === engeller.gorevliAnlamadi && <p className="font-bold text-peach">{engeller.gorevliAnlamadi}</p>}
            <div className="grid grid-cols-3 gap-2">
              {iletisimPanosu.map((p) => (
                <button key={p.ad} type="button" onClick={() => chooseAac(p.dogru)} className="rounded-2xl bg-white px-3 py-2 text-navy-900 transition hover:scale-105">
                  <span className="block text-3xl">{p.simge}</span>
                  <span className="text-sm font-bold">{p.ad}</span>
                </button>
              ))}
            </div>
          </Screen>
        )}
        {phase === "done" && (
          <Screen>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-mint">{genel.bitti}</p>
            <h2 className="text-3xl font-bold">
              {prof.ad} · {genel.sure} {fmt(result.time)}
            </h2>
            <div className="grid w-full max-w-2xl gap-3 text-left sm:grid-cols-2">
              <div className="rounded-2xl bg-accent/25 p-3">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-peach">{genel.karsilasilan}</p>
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
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-mint">{genel.neKaldirir}</p>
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
