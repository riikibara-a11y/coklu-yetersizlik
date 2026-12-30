"use client";
/* eslint-disable react-hooks/immutability -- oyun durumu ref'lerde tutulur ve her karede değiştirilir */

import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/ContentProvider";
import { gercekler, mitler, type Ifade } from "@/data/oyunlar/mitler";
import { sfx } from "@/lib/sfx";
import { ScorePanel } from "./Leaderboard";
import { BigButton, burst, C, FONT, GameFrame, Joystick, rr, Screen, stepParticles, useBest, useCanvas, useIsTouch, useKeys, useLoop, type Particle } from "./engine";

const W = 960;
const H = 600;
const WALL = 26;

type ET = "blob" | "dart" | "tank" | "split" | "mini" | "spitter" | "charger" | "ghost" | "bomber";
const ESTAT: Record<ET, { r: number; hp: number; sp: number; pts: number; color: string }> = {
  blob: { r: 16, hp: 1, sp: 72, pts: 10, color: C.lavender },
  dart: { r: 12, hp: 1, sp: 155, pts: 15, color: C.peach },
  tank: { r: 25, hp: 5, sp: 44, pts: 40, color: C.coral },
  split: { r: 19, hp: 2, sp: 64, pts: 20, color: C.butter },
  mini: { r: 10, hp: 1, sp: 118, pts: 5, color: C.butter },
  spitter: { r: 17, hp: 2, sp: 60, pts: 30, color: C.mint },
  charger: { r: 16, hp: 2, sp: 55, pts: 35, color: "#f7a1bf" },
  ghost: { r: 16, hp: 2, sp: 88, pts: 35, color: "#dfe5ff" },
  bomber: { r: 19, hp: 3, sp: 58, pts: 40, color: "#ffc86b" },
};

/* 10 dalga. 6. dalgadan sonra kalabalık artmıyor; yeni türler ve kurallar geliyor. */
const WAVE_DEF: { count: number; types: ET[]; yeni?: string }[] = [
  { count: 14, types: ["blob"] },
  { count: 18, types: ["blob", "blob", "dart"], yeni: "Yeni: Okçular — hızlı ve zikzak yaparlar." },
  { count: 22, types: ["blob", "dart", "split"], yeni: "Yeni: Bölünenler — vurulunca ikiye ayrılırlar." },
  { count: 26, types: ["blob", "dart", "split", "tank"], yeni: "Yeni: Kalkanlılar — yavaş ama dayanıklı." },
  { count: 30, types: ["blob", "dart", "split", "tank", "spitter"], yeni: "Yeni: Tükürenler — uzaktan ateş ederler." },
  { count: 34, types: ["dart", "split", "tank", "spitter", "spitter"] },
  { count: 34, types: ["dart", "split", "spitter", "charger", "charger"], yeni: "Yeni: Hücumcular — bir an durur, sonra üstüne atılırlar!" },
  { count: 34, types: ["dart", "tank", "charger", "ghost", "ghost"], yeni: "Yeni: Hayaletler — saydamken mermi işlemez." },
  { count: 34, types: ["spitter", "split", "ghost", "bomber", "bomber"], yeni: "Yeni: Bombacılar — vurulunca etrafa mermi saçarlar." },
  { count: 36, types: ["tank", "spitter", "charger", "ghost", "bomber", "dart"], yeni: "Son dalga: hepsi bir arada!" },
];
const WAVES = WAVE_DEF.length;
const STMT_PER_WAVE = 2;

/* Zorluk: kolayda daha az yaratık gelir ama puanlar da düşük olur; skor tablosunda zor oynayan öne geçer. */
type Diff = "kolay" | "orta" | "zor";
const DIFF: Record<Diff, { ad: string; count: number; max: number; speed: number; puan: number; kalp: number; aciklama: string }> = {
  kolay: { ad: "Kolay", count: 0.6, max: 0.7, speed: 0.85, puan: 0.5, kalp: 0.03, aciklama: "Daha az ve daha yavaş yaratık · puanlar ×0,5" },
  orta: { ad: "Orta", count: 1, max: 1, speed: 1, puan: 1, kalp: 0.03, aciklama: "Dengeli · puanlar ×1" },
  zor: { ad: "Zor", count: 1.25, max: 1.2, speed: 1.1, puan: 1.5, kalp: 0.05, aciklama: "Daha kalabalık ve hızlı · puanlar ×1,5" },
};

type PK = "rapid" | "triple" | "shield" | "speed" | "bomb" | "life";
const PSTYLE: Record<PK, { icon: string; color: string; name: string }> = {
  rapid: { icon: "»", color: C.butter, name: "Hızlı atış" },
  triple: { icon: "⋔", color: C.lavender, name: "Üçlü atış" },
  shield: { icon: "◈", color: C.mint, name: "Kalkan" },
  speed: { icon: "➤", color: C.blueSoft, name: "Hız" },
  bomb: { icon: "✸", color: C.coral, name: "Bomba" },
  life: { icon: "♥", color: "#ff8fa0", name: "+1 can" },
};

type Enemy = { t: ET; x: number; y: number; vx: number; vy: number; hp: number; hit: number; cd: number; wob: number; state: number; dx: number; dy: number };
type Bullet = { x: number; y: number; vx: number; vy: number; life: number; enemy?: boolean };
type Stmt = { id: number; ifade: Ifade; myth: boolean; x: number; y: number; vx: number; vy: number; w: number; h: number; life: number; dead?: boolean };
type Pow = { k: PK; x: number; y: number; life: number };
type Float = { x: number; y: number; text: string; color: string; life: number; big?: boolean };
type Decision = { ifade: Ifade; myth: boolean; taken: boolean };
type Phase = "intro" | "play" | "paused" | "wave" | "over" | "win";

const GATES = [
  { x: W / 2, y: WALL, nx: 0, ny: 1 },
  { x: W / 2, y: H - WALL, nx: 0, ny: -1 },
  { x: WALL, y: H / 2, nx: 1, ny: 0 },
  { x: W - WALL, y: H / 2, nx: -1, ny: 0 },
];

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const ghostSolid = (e: Enemy) => e.t !== "ghost" || (e.wob / 6) % 3 < 1.9;

export function MythHunter() {
  useSiteContent();
  const { ref, ctx } = useCanvas(W, H);
  const touch = useIsTouch();
  const [phase, setPhase] = useState<Phase>("intro");
  const [diff, setDiff] = useState<Diff>("orta");
  const [best, submitBest] = useBest("mit-avcisi");
  const [end, setEnd] = useState({ score: 0, wave: 0, decisions: [] as Decision[] });
  const [bubbles, setBubbles] = useState<{ id: number; text: string }[]>([]);
  const moveStick = useRef({ x: 0, y: 0, active: false });
  const aimStick = useRef({ x: 0, y: 0, active: false });
  const layer = useRef<HTMLDivElement>(null);
  const bubbleEls = useRef(new Map<number, HTMLDivElement>());

  const g = useRef({
    px: W / 2,
    py: H / 2,
    aim: 0,
    mouse: { x: W / 2 + 100, y: H / 2, down: false },
    lives: 3,
    inv: 0,
    score: 0,
    wave: 0,
    spawned: 0,
    killed: 0,
    spawnCd: 1,
    fireCd: 0,
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    stmts: [] as Stmt[],
    stmtSpawned: 0,
    pows: [] as Pow[],
    floats: [] as Float[],
    particles: [] as Particle[],
    fx: { rapid: 0, triple: 0, shield: 0, speed: 0 },
    pool: [] as { ifade: Ifade; myth: boolean }[],
    decisions: [] as Decision[],
    shake: 0,
    t: 0,
    halt: true,
    banner: 0,
    nextId: 1,
    diff: "orta" as Diff,
  });
  // Puanlar zorluk çarpanıyla eklenir
  const addScore = (n: number) => (g.current.score += Math.round(n * DIFF[g.current.diff].puan));

  const syncBubbles = () => setBubbles(g.current.stmts.filter((s) => !s.dead).map((s) => ({ id: s.id, text: s.ifade.metin })));

  const start = () => {
    Object.assign(g.current, {
      px: W / 2,
      py: H / 2,
      lives: 3,
      inv: 1.5,
      score: 0,
      wave: 0,
      spawned: 0,
      killed: 0,
      spawnCd: 1.2,
      fireCd: 0,
      enemies: [],
      bullets: [],
      stmts: [],
      stmtSpawned: 0,
      pows: [],
      floats: [],
      particles: [],
      fx: { rapid: 0, triple: 0, shield: 0, speed: 0 },
      decisions: [],
      halt: false,
      banner: 2.6,
      diff,
      // 10 mit + 10 gerçek, karışık; her dalgaya 2 tane
      pool: shuffle([...mitler.map((i) => ({ ifade: i, myth: true })), ...gercekler.map((i) => ({ ifade: i, myth: false }))]),
    });
    setBubbles([]);
    setPhase("play");
  };

  const nextWave = () => {
    const s = g.current;
    s.wave += 1;
    s.spawned = 0;
    s.killed = 0;
    s.stmtSpawned = 0;
    s.spawnCd = 1;
    s.banner = 2.6;
    s.halt = false;
    setPhase("play");
  };

  const finish = (win: boolean) => {
    const s = g.current;
    s.halt = true;
    if (win) addScore(s.lives * 1000);
    submitBest(s.score);
    s.stmts = [];
    setBubbles([]);
    setEnd({ score: s.score, wave: s.wave, decisions: [...s.decisions] });
    setPhase(win ? "win" : "over");
  };

  const keys = useKeys((k) => {
    if ((k === "p" || k === "escape") && (phase === "play" || phase === "paused")) setPhase((p) => (p === "play" ? "paused" : "play"));
    if ((k === "enter" || k === " ") && phase === "wave") nextWave();
  });

  // Fare: nişan ve ateş
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const pos = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      g.current.mouse.x = ((e.clientX - r.left) / r.width) * W;
      g.current.mouse.y = ((e.clientY - r.top) / r.height) * H;
    };
    const mv = (e: PointerEvent) => e.pointerType !== "touch" && pos(e);
    const dn = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pos(e);
      g.current.mouse.down = true;
    };
    const up = () => (g.current.mouse.down = false);
    window.addEventListener("pointermove", mv);
    cv.addEventListener("pointerdown", dn);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", mv);
      cv.removeEventListener("pointerdown", dn);
      window.removeEventListener("pointerup", up);
    };
  });

  const float = (x: number, y: number, text: string, color: string, big = false) => g.current.floats.push({ x, y, text, color, life: 0, big });

  const spawnEnemy = () => {
    const s = g.current;
    const def = WAVE_DEF[s.wave];
    const t = def.types[Math.floor(Math.random() * def.types.length)];
    const gate = GATES[Math.floor(Math.random() * 4)];
    const spread = (Math.random() - 0.5) * 90;
    s.enemies.push({
      t,
      x: gate.x + (gate.nx === 0 ? spread : 0),
      y: gate.y + (gate.ny === 0 ? spread : 0),
      vx: gate.nx * 60,
      vy: gate.ny * 60,
      hp: ESTAT[t].hp,
      hit: 0,
      cd: 1.5 + Math.random() * 1.5,
      wob: Math.random() * 6,
      state: 0,
      dx: 0,
      dy: 0,
    });
    s.spawned += 1;
  };

  const spawnStmt = () => {
    const s = g.current;
    const item = s.pool.pop();
    s.stmtSpawned += 1;
    if (!item) return;
    const horizontal = Math.random() < 0.6;
    const dir = Math.random() < 0.5 ? 1 : -1;
    // Yargılar ekranı yaklaşık 12 saniyede geçer; sonraki dalgalarda biraz yavaşlar (karar süresi uzar)
    const sp = 92 - Math.min(s.wave, 9) * 2;
    const st: Stmt = horizontal
      ? { id: s.nextId++, ...item, x: dir > 0 ? -140 : W + 140, y: 150 + Math.random() * (H - 300), vx: dir * sp, vy: (Math.random() - 0.5) * 16, w: 240, h: 70, life: 0 }
      : { id: s.nextId++, ...item, x: 200 + Math.random() * (W - 400), y: dir > 0 ? -60 : H + 60, vx: (Math.random() - 0.5) * 24, vy: dir * sp * 0.8, w: 240, h: 70, life: 0 };
    s.stmts.push(st);
    syncBubbles();
    sfx.power();
  };

  const resolveStmt = (st: Stmt, taken: boolean) => {
    const s = g.current;
    st.dead = true;
    s.decisions.push({ ifade: st.ifade, myth: st.myth, taken });
    const fx = Math.max(130, Math.min(W - 130, st.x));
    const fy = Math.max(70, Math.min(H - 70, st.y));
    if (taken && !st.myth) {
      addScore(500);
      sfx.correct();
      burst(s.particles, st.x, st.y, C.mint, 34, 300);
      float(fx, fy, "Gerçek! +500", C.mint, true);
    } else if (taken && st.myth) {
      s.score = Math.max(0, s.score - Math.round(300 * DIFF[s.diff].puan));
      sfx.wrong();
      s.shake = 0.3;
      burst(s.particles, st.x, st.y, C.red, 24, 200);
      float(fx, fy, "Bu bir mitti! −300", C.coral, true);
    } else if (!taken && st.myth) {
      addScore(100);
      float(fx, fy, "Miti geçirdin +100", C.mint);
    } else {
      float(fx, fy, "Bir gerçeği kaçırdın", C.peach);
    }
    syncBubbles();
  };

  const hurt = () => {
    const s = g.current;
    if (s.inv > 0) return;
    if (s.fx.shield > 0) {
      s.fx.shield = 0;
      s.inv = 0.8;
      sfx.boom();
      burst(s.particles, s.px, s.py, C.mint, 20, 240);
      return;
    }
    s.lives -= 1;
    s.inv = 2;
    s.shake = 0.4;
    sfx.crash();
    burst(s.particles, s.px, s.py, C.coral, 26, 260);
    for (const e of s.enemies) {
      const dx = e.x - s.px;
      const dy = e.y - s.py;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 200) {
        e.x += (dx / d) * (200 - d);
        e.y += (dy / d) * (200 - d);
        e.state = 0;
      }
    }
    s.bullets = s.bullets.filter((b) => !b.enemy);
    if (s.lives <= 0) finish(false);
  };

  const killEnemy = (e: Enemy, i: number) => {
    const s = g.current;
    const st = ESTAT[e.t];
    s.enemies.splice(i, 1);
    addScore(st.pts);
    if (e.t !== "mini") s.killed += 1;
    burst(s.particles, e.x, e.y, st.color, e.t === "tank" || e.t === "bomber" ? 22 : 10);
    sfx.hit();
    if (e.t === "split")
      for (const sgn of [-1, 1]) s.enemies.push({ t: "mini", x: e.x + sgn * 10, y: e.y, vx: sgn * 120, vy: 0, hp: 1, hit: 0, cd: 0, wob: Math.random() * 6, state: 0, dx: 0, dy: 0 });
    if (e.t === "bomber")
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        s.bullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, life: 2.6, enemy: true });
      }
    // Yaratıklar arada bir kalp düşürür (zor modda daha sık)
    if (e.t !== "mini" && s.lives < 5 && Math.random() < DIFF[s.diff].kalp + (e.t === "tank" || e.t === "bomber" ? 0.07 : 0)) {
      s.pows.push({ k: "life", x: e.x, y: e.y, life: 10 });
    } else if (Math.random() < (e.t === "tank" || e.t === "bomber" ? 0.3 : 0.07)) {
      const ks: PK[] = ["rapid", "triple", "shield", "speed", "bomb"];
      s.pows.push({ k: ks[Math.floor(Math.random() * ks.length)], x: e.x, y: e.y, life: 9 });
    }
  };

  const takePow = (p: Pow) => {
    const s = g.current;
    sfx.power();
    float(p.x, p.y - 20, PSTYLE[p.k].name, PSTYLE[p.k].color);
    if (p.k === "bomb") {
      s.shake = 0.35;
      for (let i = s.enemies.length - 1; i >= 0; i--) killEnemy(s.enemies[i], i);
      s.bullets = s.bullets.filter((b) => !b.enemy);
      sfx.boom();
      return;
    }
    if (p.k === "life") {
      s.lives = Math.min(5, s.lives + 1);
      return;
    }
    s.fx[p.k] = p.k === "shield" ? 12 : 9;
  };

  useLoop((dt, t) => {
    const s = g.current;
    const c = ctx.current;
    if (!c) return;
    s.t = t;

    if (phase === "play" && !s.halt) {
      for (const k of ["rapid", "triple", "shield", "speed"] as const) s.fx[k] = Math.max(0, s.fx[k] - dt);
      s.inv = Math.max(0, s.inv - dt);
      s.banner = Math.max(0, s.banner - dt);

      // Hareket
      const k = keys.current;
      let mx = (k.has("d") ? 1 : 0) - (k.has("a") ? 1 : 0);
      let my = (k.has("s") ? 1 : 0) - (k.has("w") ? 1 : 0);
      if (moveStick.current.active) {
        mx = moveStick.current.x;
        my = moveStick.current.y;
      }
      const m = Math.hypot(mx, my);
      if (m > 1) {
        mx /= m;
        my /= m;
      }
      const sp = s.fx.speed > 0 ? 330 : 235;
      s.px = Math.max(WALL + 16, Math.min(W - WALL - 16, s.px + mx * sp * dt));
      s.py = Math.max(WALL + 16, Math.min(H - WALL - 16, s.py + my * sp * dt));

      // Nişan ve ateş
      let firing = false;
      const ax = (k.has("arrowright") ? 1 : 0) - (k.has("arrowleft") ? 1 : 0);
      const ay = (k.has("arrowdown") ? 1 : 0) - (k.has("arrowup") ? 1 : 0);
      if (aimStick.current.active && Math.hypot(aimStick.current.x, aimStick.current.y) > 0.25) {
        s.aim = Math.atan2(aimStick.current.y, aimStick.current.x);
        firing = true;
      } else if (ax || ay) {
        s.aim = Math.atan2(ay, ax);
        firing = true;
      } else if (!touch) {
        s.aim = Math.atan2(s.mouse.y - s.py, s.mouse.x - s.px);
        firing = s.mouse.down || k.has(" ");
      }
      s.fireCd -= dt;
      if (firing && s.fireCd <= 0) {
        s.fireCd = s.fx.rapid > 0 ? 0.075 : 0.17;
        const angles = s.fx.triple > 0 ? [-0.2, 0, 0.2] : [0];
        for (const a of angles) {
          const ang = s.aim + a;
          s.bullets.push({ x: s.px + Math.cos(ang) * 20, y: s.py + Math.sin(ang) * 20, vx: Math.cos(ang) * 640, vy: Math.sin(ang) * 640, life: 1 });
        }
        sfx.shoot();
      }

      // Düşman üretimi (6. dalgadan sonra eş zamanlı düşman sayısı sabit)
      const def = WAVE_DEF[s.wave];
      s.spawnCd -= dt;
      const dd = DIFF[s.diff];
      const count = Math.round(def.count * dd.count);
      if (s.spawnCd <= 0 && s.spawned < count && s.enemies.length < Math.round((6 + Math.min(s.wave, 5) * 2) * dd.max)) {
        spawnEnemy();
        s.spawnCd = Math.max(0.5, 1.25 - Math.min(s.wave, 5) * 0.15) * (0.6 + Math.random() * 0.8);
      }

      // Her dalgada 2 yargı: biri dalga başlar başlamaz, diğeri dalganın ~%35'inde
      const due = s.stmtSpawned === 0 ? s.banner <= 1.2 : s.spawned >= count * 0.35;
      if (s.stmtSpawned < STMT_PER_WAVE && due && s.stmts.length === 0) spawnStmt();
      // Yaratıklar bitince kalan yargı hızlanır; oyuncu boşuna beklemez
      const rush = s.spawned >= count && s.enemies.length === 0 ? 3 : 1;

      // Düşmanlar
      for (const e of s.enemies) {
        const st = ESTAT[e.t];
        e.hit = Math.max(0, e.hit - dt);
        e.wob += dt * 6;
        const dx = s.px - e.x;
        const dy = s.py - e.y;
        const d = Math.hypot(dx, dy) || 1;
        let tx = dx / d;
        let ty = dy / d;
        let speed = st.sp * DIFF[s.diff].speed;
        let acc = e.t === "dart" ? 5 : 3;
        if (e.t === "spitter") {
          if (d < 230) {
            tx = -tx;
            ty = -ty;
          } else if (d < 290) {
            tx = -ty * 0.8;
            ty = (dx / d) * 0.8;
          }
          e.cd -= dt;
          if (e.cd <= 0 && d < 520) {
            e.cd = 2.2 - Math.min(s.wave, 6) * 0.1;
            s.bullets.push({ x: e.x, y: e.y, vx: (dx / d) * 210, vy: (dy / d) * 210, life: 3.2, enemy: true });
          }
        }
        if (e.t === "dart") {
          tx += Math.sin(e.wob) * 0.5;
          ty += Math.cos(e.wob) * 0.5;
        }
        if (e.t === "charger") {
          // 0: yürü, 1: hazırlan (titreşir), 2: hücum
          e.cd -= dt;
          if (e.state === 0 && e.cd <= 0 && d < 420) {
            e.state = 1;
            e.cd = 0.55;
          } else if (e.state === 1) {
            speed = 0;
            acc = 12;
            if (e.cd <= 0) {
              e.state = 2;
              e.cd = 0.5;
              e.dx = tx;
              e.dy = ty;
            }
          } else if (e.state === 2) {
            tx = e.dx;
            ty = e.dy;
            speed = 430;
            acc = 20;
            if (e.cd <= 0) {
              e.state = 0;
              e.cd = 2 + Math.random() * 1.5;
            }
          }
        }
        e.vx += (tx * speed - e.vx) * Math.min(1, dt * acc);
        e.vy += (ty * speed - e.vy) * Math.min(1, dt * acc);
        e.x = Math.max(WALL, Math.min(W - WALL, e.x + e.vx * dt));
        e.y = Math.max(WALL, Math.min(H - WALL, e.y + e.vy * dt));
        if (d < st.r + 14 && ghostSolid(e)) hurt();
      }
      for (let i = 0; i < s.enemies.length; i++)
        for (let j = i + 1; j < s.enemies.length; j++) {
          const a = s.enemies[i];
          const b = s.enemies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const min = ESTAT[a.t].r + ESTAT[b.t].r;
          const d2 = dx * dx + dy * dy;
          if (d2 < min * min && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const push = (min - d) / 2;
            a.x -= (dx / d) * push;
            a.y -= (dy / d) * push;
            b.x += (dx / d) * push;
            b.y += (dy / d) * push;
          }
        }

      // Yargı balonları: boyutları HTML'den ölçülür; oyuncu üstüne yürürse toplanır
      const lw = layer.current?.clientWidth || W;
      const scale = W / lw;
      for (const st of s.stmts) {
        if (st.dead) continue;
        st.life += dt;
        st.x += st.vx * dt * rush;
        st.y += st.vy * dt * rush;
        const el = bubbleEls.current.get(st.id);
        if (el) {
          st.w = el.offsetWidth * scale;
          st.h = el.offsetHeight * scale;
        }
        if (Math.abs(s.px - st.x) < st.w / 2 + 10 && Math.abs(s.py - st.y) < st.h / 2 + 10) {
          resolveStmt(st, true);
          continue;
        }
        const out = st.x < -st.w / 2 - 20 || st.x > W + st.w / 2 + 20 || st.y < -st.h / 2 - 20 || st.y > H + st.h / 2 + 20;
        if (out && st.life > 2) resolveStmt(st, false);
      }
      s.stmts = s.stmts.filter((st) => !st.dead);

      // Mermiler (yargı balonlarından geçer).
      // Oyuncu vurulursa hurt() düşman mermilerini temizleyip diziyi değiştirir; döngü bitmeden
      // çağrılırsa sonraki indeksler boş kalır ve oyun çöker. Bu yüzden hasar döngüden sonra verilir.
      let playerHit = false;
      for (let i = s.bullets.length - 1; i >= 0; i--) {
        const b = s.bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        let gone = b.life <= 0 || b.x < WALL - 4 || b.x > W - WALL + 4 || b.y < WALL - 4 || b.y > H - WALL + 4;
        if (!gone && b.enemy) {
          if (Math.hypot(b.x - s.px, b.y - s.py) < 18) {
            gone = true;
            playerHit = true;
          }
        } else if (!gone) {
          for (let j = s.enemies.length - 1; j >= 0; j--) {
            const e = s.enemies[j];
            if (!ghostSolid(e)) continue;
            if (Math.hypot(b.x - e.x, b.y - e.y) < ESTAT[e.t].r + 5) {
              gone = true;
              e.hp -= 1;
              e.hit = 0.1;
              if (e.hp <= 0) killEnemy(e, j);
              else sfx.bounce();
              break;
            }
          }
        }
        if (gone) s.bullets.splice(i, 1);
      }
      if (playerHit) hurt();

      for (let i = s.pows.length - 1; i >= 0; i--) {
        const p = s.pows[i];
        p.life -= dt;
        if (Math.hypot(p.x - s.px, p.y - s.py) < 30) {
          takePow(p);
          s.pows.splice(i, 1);
        } else if (p.life <= 0) s.pows.splice(i, 1);
      }

      // Dalga bitti mi? (düşmanlar bitti ve 2 yargı da karara bağlandı)
      if (!s.halt && s.spawned >= count && s.enemies.length === 0 && s.stmtSpawned >= STMT_PER_WAVE && s.stmts.length === 0) {
        s.halt = true;
        addScore(250 * (s.wave + 1));
        sfx.levelUp();
        if (s.wave === WAVES - 1) finish(true);
        else {
          setEnd({ score: s.score, wave: s.wave, decisions: [] });
          setPhase("wave");
        }
      }
    }

    // Balonların ekran konumunu güncelle (React'e uğramadan)
    for (const st of s.stmts) {
      const el = bubbleEls.current.get(st.id);
      if (el) {
        el.style.left = `${(st.x / W) * 100}%`;
        el.style.top = `${(st.y / H) * 100}%`;
      }
    }

    draw(c, s, dt, touch);
  }, true);

  const right = end.decisions.filter((d) => d.taken !== d.myth).length;
  const nextDef = WAVE_DEF[Math.min(end.wave + 1, WAVES - 1)];

  return (
    <div className="space-y-4">
      <GameFrame aspect={`${W}/${H}`} canPause={phase === "play" || phase === "paused"} paused={phase === "paused"} onPause={() => setPhase((p) => (p === "play" ? "paused" : "play"))}>
        <canvas ref={ref} className="absolute inset-0 size-full cursor-crosshair touch-none" />
        {/* Yargı balonları: okunaklı kalsın diye HTML metin */}
        <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden">
          {bubbles.map((b) => (
            <div
              key={b.id}
              ref={(el) => {
                if (el) bubbleEls.current.set(b.id, el);
                else bubbleEls.current.delete(b.id);
              }}
              className="absolute w-max max-w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-lavender bg-[#f6f3ff] px-2.5 py-1.5 text-center text-[11px] font-semibold leading-tight text-navy-900 shadow-[0_0_24px_rgba(195,180,239,0.85)] sm:max-w-[30%] sm:px-3 sm:py-2 sm:text-sm"
              style={{ left: "-50%", top: "-50%" }}
            >
              {b.text}
            </div>
          ))}
        </div>
        {touch && phase === "play" && (
          <>
            <Joystick out={moveStick} side="left" label="Hareket" />
            <Joystick out={aimStick} side="right" label="Nişan ve ateş" />
          </>
        )}
        {phase === "intro" && (
          <Screen>
            <p className="text-sm font-semibold text-blue-300">10 dalga · 3 can · 20 yargı</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Mit Avcısı</h2>
            <p className="max-w-lg text-blue-100/90">Okul bahçesine dört kapıdan yaratıklar giriyor. Hepsini vur!</p>
            <div className="grid max-w-xl gap-2 text-left text-sm sm:grid-cols-2">
              <p className="rounded-xl bg-white/10 px-3 py-2">
                Arada bir üstünde bir <b>yargı</b> yazan balon geçer. Mermiler balondan geçer; karar senin hareketinle verilir.
              </p>
              <p className="rounded-xl bg-success/30 px-3 py-2">
                Yargı <b>doğruysa (gerçek)</b>: üstüne yürü, topla → <b>+500</b>
              </p>
              <p className="rounded-xl bg-accent/30 px-3 py-2">
                Yargı <b>yanlışsa (mit)</b>: dokunma, ekrandan çıksın → <b>+100</b>. Toplarsan <b>−300</b>.
              </p>
              <p className="rounded-xl bg-white/10 px-3 py-2">Gerçeği kaçırırsan puan alamazsın. Her dalgada 2 yargı gelir.</p>
            </div>
            <p className="text-sm text-blue-100/70">
              {touch ? "Sol çubuk: hareket · Sağ çubuk: nişan al ve ateş et" : "WASD: hareket · Fare: nişan · Tıkla/basılı tut: ateş · Ok tuşlarıyla da ateş edebilirsin"}
            </p>
            <div className="w-full max-w-xl">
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
            <BigButton onClick={start}>Avı başlat</BigButton>
            {best > 0 && <p className="text-sm text-blue-100/70">Rekor: {best.toLocaleString("tr-TR")}</p>}
          </Screen>
        )}
        {phase === "paused" && (
          <Screen>
            <h2 className="text-3xl font-semibold">Duraklatıldı</h2>
            <BigButton onClick={() => setPhase("play")}>Devam et</BigButton>
          </Screen>
        )}
        {phase === "wave" && (
          <Screen>
            <p className="text-sm font-semibold text-mint">Dalga {end.wave + 1} temizlendi</p>
            <h2 className="text-3xl font-semibold">
              Sıradaki: Dalga {end.wave + 2} / {WAVES}
            </h2>
            {nextDef.yeni && <p className="rounded-xl bg-white/10 px-4 py-2 font-semibold text-butter">{nextDef.yeni}</p>}
            <p className="text-blue-100/80">Puan: {end.score.toLocaleString("tr-TR")}</p>
            <BigButton onClick={nextWave}>Devam</BigButton>
          </Screen>
        )}
        {(phase === "over" || phase === "win") && (
          <Screen>
            <h2 className="text-3xl font-semibold">{phase === "win" ? "Bütün dalgalar temizlendi!" : `Dalga ${end.wave + 1}'de yenildin`}</h2>
            <p className="text-lg">
              Puan: <b>{end.score.toLocaleString("tr-TR")}</b> · Rekor: <b>{Math.max(best, end.score).toLocaleString("tr-TR")}</b>
            </p>
            {end.decisions.length > 0 && (
              <>
                <p className="text-blue-100/80">
                  Yargı kararları: {right} / {end.decisions.length} doğru
                </p>
                <ul className="grid max-w-2xl gap-1.5 text-left text-sm sm:grid-cols-2">
                  {end.decisions.map((d, i) => (
                    <li key={i} className={`rounded-xl px-3 py-2 ${d.taken !== d.myth ? "bg-success/30" : "bg-accent/30"}`}>
                      <b>{d.myth ? "MİT" : "GERÇEK"}:</b> {d.ifade.metin}
                      <span className="block text-blue-100/80">{d.ifade.aciklama}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <ScorePanel game="mit-avcisi" score={end.score} note={DIFF[diff].ad} />
            <div className="flex flex-wrap justify-center gap-3">
              <BigButton onClick={start}>Tekrar oyna</BigButton>
              <BigButton tone="ghost" onClick={() => setPhase("intro")}>
                Zorluğu değiştir
              </BigButton>
            </div>
          </Screen>
        )}
      </GameFrame>
      <div className="flex flex-wrap gap-2 text-sm">
        {(Object.keys(PSTYLE) as PK[]).map((k) => (
          <span key={k} className="chip bg-tint text-heading">
            <span className="grid size-5 place-items-center rounded-full text-xs font-semibold text-navy-900" style={{ background: PSTYLE[k].color }}>
              {PSTYLE[k].icon}
            </span>
            {PSTYLE[k].name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
type S = {
  px: number;
  py: number;
  aim: number;
  lives: number;
  inv: number;
  score: number;
  wave: number;
  spawned: number;
  killed: number;
  enemies: Enemy[];
  bullets: Bullet[];
  stmts: Stmt[];
  pows: Pow[];
  floats: Float[];
  particles: Particle[];
  fx: { rapid: number; triple: number; shield: number; speed: number };
  shake: number;
  t: number;
  banner: number;
  diff: Diff;
};

function draw(c: CanvasRenderingContext2D, s: S, dt: number, touch: boolean) {
  c.save();
  if (s.shake > 0) {
    s.shake -= dt;
    c.translate((Math.random() - 0.5) * 30 * s.shake, (Math.random() - 0.5) * 30 * s.shake);
  }
  c.fillStyle = "#2b3360";
  c.fillRect(-20, -20, W + 40, H + 40);
  for (let y = 0; y < H; y += 40)
    for (let x = 0; x < W; x += 40) {
      c.fillStyle = (x / 40 + y / 40) % 2 ? "#2f3866" : "#29315c";
      c.fillRect(x, y, 40, 40);
    }
  c.strokeStyle = "rgba(188,200,246,0.14)";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(W / 2, H / 2, 110, 0, Math.PI * 2);
  c.stroke();
  c.strokeRect(160, 90, W - 320, H - 180);
  c.fillStyle = C.navyDeep;
  c.fillRect(0, 0, W, WALL);
  c.fillRect(0, H - WALL, W, WALL);
  c.fillRect(0, 0, WALL, H);
  c.fillRect(W - WALL, 0, WALL, H);
  for (const g of GATES) {
    c.fillStyle = "rgba(224,86,106,0.55)";
    if (g.nx === 0) c.fillRect(g.x - 60, g.y - (g.ny > 0 ? WALL : 0), 120, WALL);
    else c.fillRect(g.x - (g.nx > 0 ? WALL : 0), g.y - 60, WALL, 120);
  }
  for (const [x, y] of [
    [60, 60],
    [W - 60, 60],
    [60, H - 60],
    [W - 60, H - 60],
  ]) {
    c.fillStyle = "#3f8f78";
    c.beginPath();
    c.arc(x, y, 24, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#5bb497";
    c.beginPath();
    c.arc(x - 6, y - 6, 13, 0, Math.PI * 2);
    c.fill();
  }

  // Yargı balonlarının arkasındaki parıltı
  for (const st of s.stmts) {
    const gr = c.createRadialGradient(st.x, st.y, 10, st.x, st.y, Math.max(st.w, st.h) * 0.8);
    gr.addColorStop(0, "rgba(195,180,239,0.35)");
    gr.addColorStop(1, "rgba(195,180,239,0)");
    c.fillStyle = gr;
    c.fillRect(st.x - st.w, st.y - st.w, st.w * 2, st.w * 2);
  }

  for (const p of s.pows) {
    if (p.life < 2.5 && Math.floor(s.t * 8) % 2) continue;
    const st = PSTYLE[p.k];
    const bob = Math.sin(s.t * 4 + p.x) * 3;
    c.save();
    c.shadowColor = st.color;
    c.shadowBlur = 18;
    c.fillStyle = st.color;
    c.beginPath();
    c.arc(p.x, p.y + bob, 15, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.fillStyle = C.navyDeep;
    c.font = FONT(16);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(st.icon, p.x, p.y + bob + 1);
  }

  for (const e of s.enemies) {
    const st = ESTAT[e.t];
    const r = st.r * (1 + Math.sin(e.wob) * 0.05);
    c.save();
    c.translate(e.x, e.y);
    if (e.t === "charger" && e.state === 1) c.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
    if (!ghostSolid(e)) c.globalAlpha = 0.28;
    c.fillStyle = "rgba(0,0,0,0.22)";
    c.beginPath();
    c.ellipse(0, r * 0.9, r, r * 0.35, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = e.hit > 0 ? "#fff" : e.t === "charger" && e.state === 1 ? C.red : st.color;
    c.beginPath();
    if (e.t === "dart") {
      const a = Math.atan2(e.vy, e.vx);
      c.rotate(a);
      c.moveTo(r * 1.4, 0);
      c.lineTo(-r, r);
      c.lineTo(-r * 0.5, 0);
      c.lineTo(-r, -r);
      c.closePath();
      c.fill();
      c.rotate(-a);
    } else if (e.t === "tank") {
      rr(c, -r, -r, r * 2, r * 2, r * 0.45);
      c.fill();
      c.fillStyle = "rgba(22,27,51,0.25)";
      for (let i = 0; i < ESTAT.tank.hp - e.hp; i++) c.fillRect(-r + 6 + i * 8, r - 10, 5, 5);
    } else if (e.t === "charger") {
      // Boynuzlu, sivri gövde
      c.moveTo(-r, r * 0.7);
      c.lineTo(-r * 0.8, -r * 0.6);
      c.lineTo(-r * 0.5, -r * 1.3);
      c.lineTo(-r * 0.2, -r * 0.8);
      c.lineTo(r * 0.2, -r * 0.8);
      c.lineTo(r * 0.5, -r * 1.3);
      c.lineTo(r * 0.8, -r * 0.6);
      c.lineTo(r, r * 0.7);
      c.closePath();
      c.fill();
    } else if (e.t === "ghost") {
      c.arc(0, -r * 0.2, r, Math.PI, 0);
      c.lineTo(r, r * 0.9);
      for (let i = 0; i < 4; i++) c.lineTo(r - (i + 0.5) * (r / 2), r * (i % 2 ? 0.9 : 0.55));
      c.lineTo(-r, r * 0.9);
      c.closePath();
      c.fill();
    } else if (e.t === "bomber") {
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = C.navyDeep;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(0, -r);
      c.quadraticCurveTo(6, -r - 10, 2, -r - 14);
      c.stroke();
      c.fillStyle = Math.floor(s.t * 8) % 2 ? C.red : C.butter;
      c.beginPath();
      c.arc(2, -r - 15, 4, 0, Math.PI * 2);
      c.fill();
    } else {
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const rad = r * (1 + Math.sin(a * 5 + e.wob) * 0.08);
        if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.fill();
    }
    if (e.t !== "dart") {
      const a = Math.atan2(s.py - e.y, s.px - e.x);
      for (const sgn of [-1, 1]) {
        const ex = sgn * r * 0.35;
        const ey = -r * 0.15;
        c.fillStyle = "#fff";
        c.beginPath();
        c.arc(ex, ey, r * 0.26, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = C.navyDeep;
        c.beginPath();
        c.arc(ex + Math.cos(a) * r * 0.1, ey + Math.sin(a) * r * 0.1, r * 0.13, 0, Math.PI * 2);
        c.fill();
      }
      if (e.t === "spitter") {
        c.fillStyle = C.navyDeep;
        c.beginPath();
        c.arc(0, r * 0.4, r * 0.18, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  for (const b of s.bullets) {
    c.save();
    c.shadowColor = b.enemy ? C.mint : C.butter;
    c.shadowBlur = 10;
    c.fillStyle = b.enemy ? C.mint : "#fff7d6";
    c.beginPath();
    c.arc(b.x, b.y, b.enemy ? 7 : 5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  const blink = s.inv > 0 && Math.floor(s.t * 14) % 2 === 0;
  if (!blink) {
    c.save();
    c.translate(s.px, s.py);
    c.fillStyle = "rgba(0,0,0,0.25)";
    c.beginPath();
    c.ellipse(0, 15, 16, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.rotate(s.aim);
    rr(c, 6, -5, 26, 10, 4);
    c.fillStyle = C.butter;
    c.fill();
    c.fillStyle = C.coral;
    c.fillRect(28, -5, 5, 10);
    c.restore();
    c.fillStyle = C.blue;
    c.beginPath();
    c.arc(0, 0, 16, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#f2c7a5";
    c.beginPath();
    c.arc(0, -4, 10, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#3b2d2a";
    c.beginPath();
    c.arc(0, -7, 10, Math.PI, Math.PI * 2);
    c.fill();
    c.restore();
    if (s.fx.shield > 0) {
      c.strokeStyle = `rgba(147,211,190,${0.55 + Math.sin(s.t * 8) * 0.3})`;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(s.px, s.py, 26, 0, Math.PI * 2);
      c.stroke();
    }
  }

  stepParticles(c, s.particles, dt);

  for (let i = s.floats.length - 1; i >= 0; i--) {
    const f = s.floats[i];
    f.life += dt;
    if (f.life > 1.8) {
      s.floats.splice(i, 1);
      continue;
    }
    c.globalAlpha = Math.min(1, 1.8 - f.life);
    c.font = FONT(f.big ? 24 : 18);
    c.textAlign = "center";
    c.lineWidth = 5;
    c.strokeStyle = C.navyDeep;
    c.strokeText(f.text, f.x, f.y - f.life * 30);
    c.fillStyle = f.color;
    c.fillText(f.text, f.x, f.y - f.life * 30);
    c.globalAlpha = 1;
  }

  // HUD
  c.textBaseline = "middle";
  rr(c, WALL + 10, WALL + 8, 270, 46, 14);
  c.fillStyle = "rgba(22,27,51,0.6)";
  c.fill();
  c.fillStyle = C.white;
  c.font = FONT(20);
  c.textAlign = "left";
  c.fillText(s.score.toLocaleString("tr-TR"), WALL + 24, WALL + 31);
  c.fillStyle = C.coral;
  c.fillText("♥".repeat(Math.max(0, s.lives)), WALL + 140, WALL + 31);
  const def = WAVE_DEF[Math.min(s.wave, WAVES - 1)];
  rr(c, W / 2 - 110, WALL + 8, 220, 46, 14);
  c.fillStyle = "rgba(22,27,51,0.6)";
  c.fill();
  c.fillStyle = C.white;
  c.font = FONT(15);
  c.textAlign = "center";
  c.fillText(`Dalga ${s.wave + 1} / ${WAVES}`, W / 2, WALL + 24);
  rr(c, W / 2 - 90, WALL + 38, 180, 6, 3);
  c.fillStyle = "rgba(255,255,255,0.2)";
  c.fill();
  rr(c, W / 2 - 90, WALL + 38, Math.max(6, 180 * Math.min(1, s.killed / Math.round(def.count * DIFF[s.diff].count))), 6, 3);
  c.fillStyle = C.mint;
  c.fill();
  let ix = WALL + 14;
  for (const k of ["rapid", "triple", "shield", "speed"] as const) {
    if (s.fx[k] <= 0) continue;
    c.fillStyle = PSTYLE[k].color;
    c.font = FONT(14);
    c.textAlign = "left";
    c.fillText(`${PSTYLE[k].icon} ${Math.ceil(s.fx[k])}s`, ix, H - WALL - (touch ? 150 : 18));
    ix += 70;
  }
  if (s.banner > 0) {
    c.globalAlpha = Math.min(1, s.banner);
    c.textAlign = "center";
    c.lineWidth = 6;
    c.strokeStyle = C.navyDeep;
    c.fillStyle = C.white;
    c.font = FONT(44);
    c.strokeText(`DALGA ${s.wave + 1}`, W / 2, H / 2 - 70);
    c.fillText(`DALGA ${s.wave + 1}`, W / 2, H / 2 - 70);
    if (def.yeni) {
      c.font = FONT(20);
      c.fillStyle = C.butter;
      c.strokeText(def.yeni, W / 2, H / 2 - 30);
      c.fillText(def.yeni, W / 2, H / 2 - 30);
    }
    c.globalAlpha = 1;
  }
  c.restore();
}
