"use client";
/* eslint-disable react-hooks/immutability -- oyun durumu ref'lerde tutulur ve her karede değiştirilir */

import { useRef, useState } from "react";
import { sorular, type Soru } from "@/data/oyunlar/kosu-sorulari";
import { sfx } from "@/lib/sfx";
import { BigButton, burst, C, FONT, GameFrame, rr, Screen, stepParticles, useBest, useCanvas, useKeys, useLoop, useSwipe, type Particle } from "./engine";

/* ---------------- Sabitler ---------------- */
const W = 800;
const H = 500;
const HORIZON = 168;
const GROUND = 462;
const F = 7;
const LANE = 175;
const UNIT = 100;
const ZFAR = 70;
const TARGET = 100_000;
const QUESTIONS = Math.min(15, sorular.length);

type Kind = "car" | "bus" | "barrier" | "boxes" | "sign" | "coin" | "card";
type Obj = { kind: Kind; lane: number; z: number; len: number; color?: string; dead?: boolean };
type Phase = "intro" | "play" | "paused" | "question" | "over" | "win";
type Answer = { soru: Soru; secilen: number };

const KIND: Record<Kind, { len: number; type: "block" | "low" | "high" | "coin" | "card"; h: number }> = {
  car: { len: 1.8, type: "block", h: 0.85 },
  bus: { len: 4.2, type: "block", h: 1.5 },
  barrier: { len: 0.35, type: "low", h: 0.5 },
  boxes: { len: 0.7, type: "low", h: 0.62 },
  sign: { len: 0.35, type: "high", h: 1.2 },
  coin: { len: 0.4, type: "coin", h: 0.3 },
  card: { len: 0.6, type: "card", h: 0.5 },
};

function proj(x: number, z: number) {
  const s = F / (F + Math.max(z, -F + 0.5));
  return { x: W / 2 + x * LANE * s, y: HORIZON + (GROUND - HORIZON) * s, s };
}

export function SchoolRun() {
  const { ref, ctx } = useCanvas(W, H);
  const frame = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [best, submitBest] = useBest("okul-kosusu");
  const [q, setQ] = useState<{ soru: Soru; secilen: number | null; no: number } | null>(null);
  const [result, setResult] = useState({ score: 0, answers: [] as Answer[], asked: 0 });

  const g = useRef({
    objs: [] as Obj[],
    lane: 0,
    laneX: 0,
    jy: 0,
    vy: 0,
    slide: 0,
    dist: 0,
    bonus: 0,
    coins: 0,
    speedBoost: 0,
    nextRow: 10,
    qTimer: 18,
    spawnedQ: 0,
    askedQ: 0,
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
  const speed = () => 14 + Math.min(21, g.current.dist / 240) + g.current.speedBoost;

  const reset = () => {
    Object.assign(g.current, {
      objs: [],
      lane: 0,
      laneX: 0,
      jy: 0,
      vy: 0,
      slide: 0,
      dist: 0,
      bonus: 0,
      coins: 0,
      speedBoost: 0,
      nextRow: 12,
      qTimer: 20 + Math.random() * 10,
      spawnedQ: 0,
      askedQ: 0,
      shield: 0,
      invuln: 0,
      answers: [],
      particles: [],
      shake: 0,
      halt: false,
    });
    setPhase("play");
  };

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
    if (a === "up" && s.jy <= 0.001) {
      s.vy = 9.2;
      s.slide = 0;
      sfx.jump();
    }
    if (a === "down") {
      if (s.jy > 0.05) s.vy = -14;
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
    const d = Math.min(1, s.dist / 4500);
    const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5);
    const roll = Math.random();
    const count = roll < 0.22 * d ? 3 : roll < 0.62 - 0.25 * d ? 1 : 2;
    const pick = (): Kind => {
      const r = Math.random();
      if (r < 0.1 + 0.1 * d) return "bus";
      if (r < 0.42) return "car";
      if (r < 0.62) return "barrier";
      if (r < 0.78) return "boxes";
      return "sign";
    };
    const row: Obj[] = [];
    for (let i = 0; i < count; i++) {
      let kind = pick();
      // Üç şerit doluysa en az biri aşılabilir olmalı
      if (count === 3 && i === 2 && row.every((o) => KIND[o.kind].type === "block")) kind = Math.random() < 0.5 ? "barrier" : "sign";
      row.push({ kind, lane: lanes[i], z: ZFAR, len: KIND[kind].len, color: [C.coral, C.blue, C.lavender, C.mintDeep][Math.floor(Math.random() * 4)] });
    }
    s.objs.push(...row);
    const freeLanes = [-1, 0, 1].filter((l) => !row.some((o) => o.lane === l));
    // Altın sırası
    if (freeLanes.length && Math.random() < 0.65) {
      const l = freeLanes[Math.floor(Math.random() * freeLanes.length)];
      for (let i = 0; i < 5; i++) s.objs.push({ kind: "coin", lane: l, z: ZFAR + 1 + i * 1.5, len: KIND.coin.len });
    }
    // Soru kartı: 30–60 sn'de bir
    if (s.qTimer <= 0 && s.spawnedQ < QUESTIONS) {
      const options = [-1, 0, 1].filter((l) => !row.some((o) => o.lane === l && KIND[o.kind].type === "block"));
      const l = options[Math.floor(Math.random() * options.length)] ?? 0;
      s.objs.push({ kind: "card", lane: l, z: ZFAR + 4, len: KIND.card.len });
      s.spawnedQ += 1;
      s.qTimer = 30 + Math.random() * 30;
    }
  };

  const crash = () => {
    const s = g.current;
    s.halt = true;
    sfx.crash();
    s.shake = 0.5;
    s.flash = 0.4;
    const sc = score();
    submitBest(sc);
    setResult({ score: sc, answers: [...s.answers], asked: s.askedQ });
    setPhase("over");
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
      s.invuln = Math.max(0, s.invuln - dt);
      s.slide = Math.max(0, s.slide - dt);
      s.laneX += (s.lane - s.laneX) * Math.min(1, dt * 14);
      if (s.jy > 0 || s.vy > 0) {
        s.vy -= 27 * dt;
        s.jy = Math.max(0, s.jy + s.vy * dt);
        if (s.jy === 0) s.vy = 0;
      }

      s.nextRow -= v * dt;
      if (s.nextRow <= 0) {
        spawnRow();
        s.nextRow = Math.max(10, 18 - s.dist / 400) + Math.random() * 3;
      }

      for (const o of s.objs) {
        o.z -= v * dt;
        if (o.dead) continue;
        const k = KIND[o.kind];
        // Bu karede kat edilen yolu da hesaba kat (düşük FPS'te içinden geçmesin)
        const overlap = o.z < 0.35 && o.z + o.len + v * dt > -0.35;
        const sameLane = Math.abs(s.laneX - o.lane) < 0.45;
        if (!overlap || !sameLane) continue;
        if (k.type === "coin") {
          o.dead = true;
          s.coins += 1;
          s.bonus += 50;
          sfx.coin();
          const p = proj(o.lane, 0);
          burst(s.particles, p.x, p.y - 40, C.butter, 8, 120);
          continue;
        }
        if (k.type === "card") {
          o.dead = true;
          s.askedQ += 1;
          sfx.power();
          const soru = sorular[(s.askedQ - 1) % sorular.length];
          setQ({ soru, secilen: null, no: s.askedQ });
          setPhase("question");
          s.halt = true;
          break;
        }
        const avoided = (k.type === "low" && s.jy > k.h - 0.08) || (k.type === "high" && s.slide > 0);
        if (avoided || s.invuln > 0) continue;
        if (s.shield > 0) {
          o.dead = true;
          s.shield = 0;
          sfx.boom();
          const p = proj(o.lane, Math.max(0, o.z));
          burst(s.particles, p.x, p.y - 50, C.mint, 24, 260);
          s.shake = 0.25;
          continue;
        }
        crash();
        break;
      }
      s.objs = s.objs.filter((o) => o.z + o.len > -3 && !(o.dead && o.kind !== "card" && o.z < -1));

      if (!s.halt && score() >= TARGET) {
        s.halt = true;
        sfx.levelUp();
        submitBest(score());
        setResult({ score: score(), answers: [...s.answers], asked: s.askedQ });
        setPhase("win");
      }
    }

    draw(c, s, dt, score(), speed());
  }, true);

  const correct = result.answers.filter((a) => a.secilen === a.soru.dogru).length;

  return (
    <div className="space-y-4" ref={frame}>
      <GameFrame aspect={`${W}/${H}`} canPause={phase === "play" || phase === "paused"} paused={phase === "paused"} onPause={() => setPhase((p) => (p === "play" ? "paused" : "play"))}>
        <canvas ref={ref} className="absolute inset-0 size-full touch-none" />
        {phase === "intro" && (
          <Screen>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">Hedef: 100.000 puan · 15 soru</p>
            <h2 className="text-3xl font-bold sm:text-4xl">Okul Koşusu</h2>
            <p className="max-w-md text-blue-100/90">
              Okul yolundaki engellerden kaç. Arabalardan şerit değiştirerek, bariyer ve kutulardan zıplayarak, iskelelerin altından kayarak geç. Yolda
              beliren <b>?</b> kartlarını topla: oyun durur ve bir soru gelir. Doğru cevap 1.500 puan ve bir kalkan kazandırır.
            </p>
            <p className="text-sm text-blue-100/70">← → şerit · ↑ / boşluk zıpla · ↓ kay · telefonda kaydır</p>
            <BigButton onClick={reset}>Koşmaya başla</BigButton>
            {best > 0 && <p className="text-sm text-blue-100/70">Rekor: {best.toLocaleString("tr-TR")}</p>}
          </Screen>
        )}
        {phase === "paused" && (
          <Screen>
            <h2 className="text-3xl font-bold">Duraklatıldı</h2>
            <BigButton onClick={() => setPhase("play")}>Devam et</BigButton>
          </Screen>
        )}
        {phase === "question" && q && (
          <Screen>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-lavender">
              Soru {q.no} / {QUESTIONS}
            </p>
            <h2 className="max-w-xl text-xl font-bold sm:text-2xl">{q.soru.soru}</h2>
            <div className="grid w-full max-w-xl gap-2">
              {q.soru.siklar.map((sk, i) => {
                const chosen = q.secilen === i;
                const isRight = i === q.soru.dogru;
                const done = q.secilen !== null;
                return (
                  <button
                    key={sk}
                    type="button"
                    disabled={done}
                    onClick={() => answer(i)}
                    className={`rounded-2xl px-4 py-3 text-left font-bold ring-1 transition ${
                      done && isRight
                        ? "bg-success text-white ring-success"
                        : done && chosen
                          ? "bg-accent text-white ring-accent"
                          : "bg-white/10 ring-white/25 hover:bg-white/20"
                    }`}
                  >
                    <span className="mr-2 text-white/60">{i + 1}.</span>
                    {sk}
                  </button>
                );
              })}
            </div>
            {q.secilen !== null && (
              <>
                <p className="max-w-xl text-blue-100/90">
                  <b className={q.secilen === q.soru.dogru ? "text-mint" : "text-peach"}>{q.secilen === q.soru.dogru ? "Doğru! +1.500 ve kalkan" : "Yanlış."}</b>{" "}
                  {q.soru.aciklama}
                </p>
                <BigButton onClick={resume}>Koşuya dön</BigButton>
              </>
            )}
          </Screen>
        )}
        {(phase === "over" || phase === "win") && (
          <Screen>
            <h2 className="text-3xl font-bold">{phase === "win" ? "100.000! Okula vardın 🎉" : "Çarptın!"}</h2>
            <p className="text-lg">
              Puan: <b>{result.score.toLocaleString("tr-TR")}</b> · Rekor: <b>{Math.max(best, result.score).toLocaleString("tr-TR")}</b>
            </p>
            <p className="text-blue-100/80">
              Sorular: {correct} doğru / {result.asked} cevaplandı · toplam {QUESTIONS}
            </p>
            {result.answers.some((a) => a.secilen !== a.soru.dogru) && (
              <ul className="max-w-xl space-y-1 text-left text-sm">
                {result.answers
                  .filter((a) => a.secilen !== a.soru.dogru)
                  .map((a) => (
                    <li key={a.soru.soru} className="rounded-xl bg-white/10 px-3 py-2">
                      {a.soru.soru} <b className="text-mint">→ {a.soru.siklar[a.soru.dogru]}</b>
                    </li>
                  ))}
              </ul>
            )}
            <BigButton onClick={reset}>Tekrar koş</BigButton>
          </Screen>
        )}
      </GameFrame>
    </div>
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
  invuln: number;
  askedQ: number;
  particles: Particle[];
  shake: number;
  t: number;
  flash: number;
};

function draw(c: CanvasRenderingContext2D, s: S, dt: number, sc: number, v: number) {
  c.save();
  if (s.shake > 0) {
    s.shake -= dt;
    c.translate((Math.random() - 0.5) * 24 * s.shake, (Math.random() - 0.5) * 24 * s.shake);
  }

  // Gökyüzü
  const sky = c.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, "#7d90e8");
  sky.addColorStop(0.55, "#c3b4ef");
  sky.addColorStop(1, "#f6c4a8");
  c.fillStyle = sky;
  c.fillRect(-20, -20, W + 40, HORIZON + 20);
  // Güneş
  c.fillStyle = "rgba(255,240,190,0.85)";
  c.beginPath();
  c.arc(W / 2 + 150, HORIZON - 34, 30, 0, Math.PI * 2);
  c.fill();
  // Bulutlar
  c.fillStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 4; i++) {
    const x = ((i * 260 - s.dist * 0.6) % (W + 200) + W + 200) % (W + 200) - 100;
    const y = 30 + (i % 2) * 34;
    c.beginPath();
    c.ellipse(x, y, 46, 14, 0, 0, Math.PI * 2);
    c.ellipse(x + 26, y - 8, 26, 14, 0, 0, Math.PI * 2);
    c.fill();
  }
  // Uzak şehir (paralaks)
  c.fillStyle = "rgba(52,61,104,0.35)";
  for (let i = 0; i < 18; i++) {
    const bw = 40 + ((i * 37) % 30);
    const bh = 30 + ((i * 53) % 50);
    const x = ((i * 70 - s.dist * 1.2) % (W + 140) + W + 140) % (W + 140) - 70;
    c.fillRect(x, HORIZON - bh, bw, bh);
  }
  // Okul binası (ufukta)
  c.fillStyle = C.peach;
  c.fillRect(W / 2 - 46, HORIZON - 44, 92, 44);
  c.fillStyle = C.coral;
  c.beginPath();
  c.moveTo(W / 2 - 54, HORIZON - 44);
  c.lineTo(W / 2, HORIZON - 70);
  c.lineTo(W / 2 + 54, HORIZON - 44);
  c.fill();
  c.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 4; i++) c.fillRect(W / 2 - 38 + i * 21, HORIZON - 36, 12, 10);
  c.fillStyle = C.navyMid;
  c.fillRect(W / 2 - 8, HORIZON - 18, 16, 18);

  // Zemin (çimen)
  const grass = c.createLinearGradient(0, HORIZON, 0, H);
  grass.addColorStop(0, "#a9d9c4");
  grass.addColorStop(1, "#6fbf9f");
  c.fillStyle = grass;
  c.fillRect(-20, HORIZON, W + 40, H - HORIZON + 20);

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
  // Kaldırımlar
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
  // Şerit çizgileri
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
  // Yol kenarı süsleri (ağaç / direk)
  const decoOff = s.dist % 8;
  const decos: { x: number; z: number; tree: boolean }[] = [];
  for (let z = ZFAR - decoOff; z > -2; z -= 8)
    for (const side of [-1, 1]) decos.push({ x: side * 2.5, z, tree: Math.round((z + s.dist) / 8) % 2 === 0 });
  decos.sort((p, q) => q.z - p.z);
  for (const dc of decos) {
    const p = proj(dc.x, dc.z);
    if (dc.tree) {
      c.fillStyle = "#8a6a55";
      c.fillRect(p.x - 5 * p.s, p.y - 60 * p.s, 10 * p.s, 60 * p.s);
      c.fillStyle = "#4fae8f";
      c.beginPath();
      c.arc(p.x, p.y - 80 * p.s, 34 * p.s, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.18)";
      c.beginPath();
      c.arc(p.x - 10 * p.s, p.y - 90 * p.s, 14 * p.s, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = C.navyMid;
      c.fillRect(p.x - 3 * p.s, p.y - 120 * p.s, 6 * p.s, 120 * p.s);
      c.fillStyle = C.butter;
      c.beginPath();
      c.arc(p.x - (dc.x > 0 ? 14 : -14) * p.s, p.y - 118 * p.s, 8 * p.s, 0, Math.PI * 2);
      c.fill();
    }
  }

  // Nesneler (uzaktan yakına)
  const sorted = [...s.objs].filter((o) => !o.dead || o.kind === "card").sort((p, q) => q.z - p.z);
  for (const o of sorted) {
    if (o.dead) continue;
    if (o.z > ZFAR) continue;
    drawObj(c, o, s.t);
  }

  drawPlayer(c, s);
  stepParticles(c, s.particles, dt);

  // Hız çizgileri
  if (v > 26) {
    c.strokeStyle = `rgba(255,255,255,${Math.min(0.25, (v - 26) / 40)})`;
    c.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const y = HORIZON + 40 + ((i * 47 + s.t * 900) % (H - HORIZON));
      const x = i % 2 ? 30 + (i * 13) % 60 : W - 30 - (i * 13) % 60;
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
  c.fillText("Hedef 100.000", 160, 34);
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
  c.fillText(`? ${s.askedQ}/${QUESTIONS}   ★ ${s.coins}`, W / 2, 30);

  if (s.shield > 0) {
    c.fillStyle = C.mint;
    c.font = FONT(14);
    c.fillText(`Kalkan ${Math.ceil(s.shield)} sn`, W / 2, 60);
  }

  if (s.flash > 0) {
    s.flash -= dt;
    c.fillStyle = `rgba(224,86,106,${s.flash})`;
    c.fillRect(-20, -20, W + 40, H + 40);
  }
  c.restore();
}

function drawObj(c: CanvasRenderingContext2D, o: Obj, t: number) {
  const z = Math.max(o.z, -0.9);
  const p = proj(o.lane, z);
  const s = p.s;
  const w = LANE * 0.78 * s;
  c.save();
  // Gölge
  c.fillStyle = "rgba(22,27,51,0.22)";
  c.beginPath();
  c.ellipse(p.x, p.y, w * 0.55, 7 * s, 0, 0, Math.PI * 2);
  c.fill();

  if (o.kind === "car" || o.kind === "bus") {
    const h = (o.kind === "bus" ? 1.45 : 0.82) * UNIT * s;
    const bw = o.kind === "bus" ? w * 1.02 : w * 0.92;
    const col = o.kind === "bus" ? C.butter : o.color ?? C.coral;
    rr(c, p.x - bw / 2, p.y - h, bw, h - 8 * s, 12 * s);
    c.fillStyle = col;
    c.fill();
    // Arka cam
    rr(c, p.x - bw * 0.36, p.y - h + 8 * s, bw * 0.72, h * (o.kind === "bus" ? 0.35 : 0.34), 8 * s);
    c.fillStyle = "rgba(35,42,77,0.75)";
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fillRect(p.x - bw * 0.3, p.y - h + 12 * s, bw * 0.12, h * 0.25);
    // Stop lambaları
    c.fillStyle = C.red;
    rr(c, p.x - bw / 2 + 6 * s, p.y - h * 0.45, bw * 0.16, 9 * s, 4 * s);
    c.fill();
    rr(c, p.x + bw / 2 - 6 * s - bw * 0.16, p.y - h * 0.45, bw * 0.16, 9 * s, 4 * s);
    c.fill();
    // Plaka
    c.fillStyle = C.white;
    rr(c, p.x - bw * 0.14, p.y - h * 0.3, bw * 0.28, 10 * s, 2 * s);
    c.fill();
    if (o.kind === "bus") {
      c.fillStyle = C.navy;
      c.font = FONT(Math.max(6, 14 * s));
      c.textAlign = "center";
      c.fillText("OKUL", p.x, p.y - h * 0.5);
    }
    // Tekerlekler
    c.fillStyle = C.navyDeep;
    rr(c, p.x - bw / 2 + 4 * s, p.y - 12 * s, 18 * s, 12 * s, 4 * s);
    c.fill();
    rr(c, p.x + bw / 2 - 22 * s, p.y - 12 * s, 18 * s, 12 * s, 4 * s);
    c.fill();
  } else if (o.kind === "barrier") {
    const h = 0.5 * UNIT * s;
    c.fillStyle = C.navyMid;
    c.fillRect(p.x - w * 0.4, p.y - h, 6 * s, h);
    c.fillRect(p.x + w * 0.4 - 6 * s, p.y - h, 6 * s, h);
    rr(c, p.x - w / 2, p.y - h, w, 18 * s, 4 * s);
    c.fillStyle = C.white;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = C.coral;
    for (let i = -4; i < 10; i++) {
      c.beginPath();
      c.moveTo(p.x - w / 2 + i * 22 * s, p.y - h);
      c.lineTo(p.x - w / 2 + i * 22 * s + 11 * s, p.y - h);
      c.lineTo(p.x - w / 2 + i * 22 * s - 7 * s, p.y - h + 18 * s);
      c.lineTo(p.x - w / 2 + i * 22 * s - 18 * s, p.y - h + 18 * s);
      c.fill();
    }
    c.restore();
  } else if (o.kind === "boxes") {
    const bs = 0.34 * UNIT * s;
    const box = (x: number, y: number) => {
      rr(c, x, y, bs, bs, 3 * s);
      c.fillStyle = "#d9a77c";
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.fillRect(x + bs * 0.42, y, bs * 0.16, bs);
      c.strokeStyle = "rgba(90,60,40,0.4)";
      c.lineWidth = 1.5 * s;
      c.strokeRect(x, y, bs, bs);
    };
    box(p.x - bs * 1.05, p.y - bs);
    box(p.x + bs * 0.05, p.y - bs);
    box(p.x - bs * 0.5, p.y - bs * 1.95);
  } else if (o.kind === "sign") {
    const top = 1.25 * UNIT * s;
    const barH = 0.34 * UNIT * s;
    c.fillStyle = C.navyMid;
    c.fillRect(p.x - w * 0.5, p.y - top, 7 * s, top);
    c.fillRect(p.x + w * 0.5 - 7 * s, p.y - top, 7 * s, top);
    rr(c, p.x - w * 0.55, p.y - top, w * 1.1, barH, 6 * s);
    c.fillStyle = C.butter;
    c.fill();
    c.fillStyle = C.navy;
    c.font = FONT(Math.max(6, 15 * s));
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("DİKKAT · İSKELE", p.x, p.y - top + barH / 2);
  } else if (o.kind === "coin") {
    const r = 13 * s;
    const y = p.y - 38 * s + Math.sin(t * 6 + o.z) * 5 * s;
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

  // Gölge
  c.fillStyle = "rgba(22,27,51,0.28)";
  c.beginPath();
  c.ellipse(p.x, p.y, 30 * sc * (1 - Math.min(0.5, s.jy / 3)), 8 * sc, 0, 0, Math.PI * 2);
  c.fill();
  if (blink) return;

  c.save();
  c.translate(p.x, p.y - lift);
  c.scale(sc, sc);
  const tilt = (s.laneX - Math.round(s.laneX)) * -0.6;
  c.rotate(tilt);

  if (sliding) {
    // Kayma: alçak, öne eğik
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
    // Bacaklar
    c.strokeStyle = C.navy;
    c.lineWidth = 11;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-8, -40);
    c.lineTo(-8 + run * 9, -6 - Math.max(0, run) * 8);
    c.moveTo(8, -40);
    c.lineTo(8 - run * 9, -6 - Math.max(0, -run) * 8);
    c.stroke();
    // Ayakkabılar
    c.fillStyle = C.white;
    c.beginPath();
    c.arc(-8 + run * 9, -4 - Math.max(0, run) * 8, 7, 0, Math.PI * 2);
    c.arc(8 - run * 9, -4 - Math.max(0, -run) * 8, 7, 0, Math.PI * 2);
    c.fill();
    // Gövde
    rr(c, -20, -86, 40, 50, 14);
    c.fillStyle = C.blue;
    c.fill();
    // Kollar
    c.strokeStyle = "#f2c7a5";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(-20, -78);
    c.lineTo(-27 - run * 6, -52);
    c.moveTo(20, -78);
    c.lineTo(27 + run * 6, -52);
    c.stroke();
    // Sırt çantası
    rr(c, -16, -84, 32, 38, 10);
    c.fillStyle = C.coral;
    c.fill();
    rr(c, -11, -66, 22, 12, 5);
    c.fillStyle = "#f7a99d";
    c.fill();
    // Baş (arkadan)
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

  if (s.shield > 0) {
    c.save();
    c.strokeStyle = `rgba(147,211,190,${0.6 + Math.sin(s.t * 8) * 0.3})`;
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(p.x, p.y - lift - 55 * sc, 46 * sc, 66 * sc, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
}
