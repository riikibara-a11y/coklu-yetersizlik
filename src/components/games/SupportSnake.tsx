"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/ContentProvider";
import { ogrenciler } from "@/data/oyunlar/destek-yilani";
import { sfx } from "@/lib/sfx";
import { ScorePanel } from "./Leaderboard";
import { BigButton, burst, C, DPad, FONT, GameFrame, Joystick, rr, Screen, stepParticles, useBest, useCanvas, useIsTouch, useKeys, useLoop, useSwipe, type Particle } from "./engine";

const N = 22;
const CELL = 30;
const PANEL = 100;
const W = N * CELL;
const H = PANEL + N * CELL;
const PER_STUDENT = 5;
const INTERVAL = [0.155, 0.135, 0.118, 0.104, 0.092];

type P = { x: number; y: number };
type Dir = "up" | "down" | "left" | "right";
type Item = P & { label: string; correct: boolean; born: number };
type Float = { x: number; y: number; text: string; color: string; life: number };
type Phase = "intro" | "play" | "paused" | "student" | "over" | "win";

const DV: Record<Dir, P> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPP: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
/** Dokunmatik kontrol türü: yön tuşları ya da joystick (isteğe bağlı) */
type Ctrl = "dpad" | "joystick";
const CTRL_KEY = "destek-yilani-kontrol";
/** Joystick bu kadar itilince yön değişir (0..1) */
const STICK_DEAD = 0.45;

export function SupportSnake() {
  useSiteContent();
  const { ref, ctx } = useCanvas(W, H);
  const frame = useRef<HTMLDivElement>(null);
  const touch = useIsTouch();
  const [phase, setPhase] = useState<Phase>("intro");
  const [hud, setHud] = useState({ student: 0, total: 0, hearts: 3, score: 0 });
  const [best, submitBest] = useBest("destek-yilani");
  // 5 kez yenilen oyuncuya son kaldığı öğrenciden devam etme seçeneği sunulur
  const CONTINUE_AFTER = 5;
  const [deaths, setDeaths] = useState(0);
  const [continued, setContinued] = useState(false);
  const [ctrl, setCtrlState] = useState<Ctrl>("dpad");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tercih yalnızca tarayıcıda okunabilir
    if (localStorage.getItem(CTRL_KEY) === "joystick") setCtrlState("joystick");
  }, []);
  const setCtrl = (c: Ctrl) => {
    setCtrlState(c);
    localStorage.setItem(CTRL_KEY, c);
  };
  const stick = useRef({ x: 0, y: 0, active: false });

  const g = useRef({
    snake: [] as P[],
    prev: [] as P[],
    dir: "right" as Dir,
    queue: [] as Dir[],
    acc: 0,
    grow: 0,
    items: [] as Item[],
    obstacles: [] as P[],
    student: 0,
    got: 0,
    total: 0,
    hearts: 3,
    score: 0,
    order: [] as string[],
    floats: [] as Float[],
    particles: [] as Particle[],
    shake: 0,
    t: 0,
    halt: false,
  });

  const occupied = (p: P) => {
    const s = g.current;
    return s.snake.some((q) => q.x === p.x && q.y === p.y) || s.obstacles.some((q) => q.x === p.x && q.y === p.y) || s.items.some((q) => q.x === p.x && q.y === p.y);
  };

  const freeCell = (minFromHead = 4): P => {
    const s = g.current;
    const head = s.snake[0];
    for (let i = 0; i < 500; i++) {
      const p = { x: 1 + Math.floor(Math.random() * (N - 2)), y: 1 + Math.floor(Math.random() * (N - 2)) };
      if (occupied(p)) continue;
      if (head && Math.abs(p.x - head.x) + Math.abs(p.y - head.y) < minFromHead) continue;
      if (s.items.some((q) => Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 5)) continue;
      return p;
    }
    return { x: 2, y: 2 };
  };

  const spawnItems = () => {
    const s = g.current;
    const st = ogrenciler[s.student];
    s.items = [];
    const correctLabel = s.order[s.got];
    const wrongLabel = st.yanlis[Math.floor(Math.random() * st.yanlis.length)];
    const pair = shuffle([
      { label: correctLabel, correct: true },
      { label: wrongLabel, correct: false },
    ]);
    for (const it of pair) s.items.push({ ...freeCell(), ...it, born: s.t });
  };

  const addObstacles = (student: number) => {
    const s = g.current;
    if (student < 3) return;
    const shapes: P[][] =
      student === 3
        ? [
            Array.from({ length: 6 }, (_, i) => ({ x: 4 + i, y: 6 })),
            Array.from({ length: 6 }, (_, i) => ({ x: 12 + i, y: 15 })),
          ]
        : [
            Array.from({ length: 5 }, (_, i) => ({ x: 15, y: 3 + i })),
            Array.from({ length: 5 }, (_, i) => ({ x: 6, y: 13 + i })),
            Array.from({ length: 4 }, (_, i) => ({ x: 9 + i, y: 10 })),
          ];
    const head = s.snake[0];
    for (const shape of shapes)
      for (const p of shape) {
        if (s.snake.some((q) => q.x === p.x && q.y === p.y)) continue;
        if (Math.abs(p.x - head.x) + Math.abs(p.y - head.y) < 4) continue;
        s.obstacles.push(p);
      }
  };

  const beginStudent = useCallback((idx: number) => {
    const s = g.current;
    s.student = idx;
    s.got = 0;
    s.order = shuffle(ogrenciler[idx].dogru).slice(0, PER_STUDENT);
    addObstacles(idx);
    spawnItems();
    s.halt = true;
    setHud({ student: idx, total: s.total, hearts: s.hearts, score: s.score });
    setPhase("student");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = (from = 0) => {
    const s = g.current;
    setContinued(from > 0);
    s.snake = [
      { x: 6, y: 11 },
      { x: 5, y: 11 },
      { x: 4, y: 11 },
      { x: 3, y: 11 },
    ];
    s.prev = s.snake.map((p) => ({ ...p }));
    s.dir = "right";
    s.queue = [];
    s.acc = 0;
    s.grow = 0;
    s.obstacles = [];
    s.items = [];
    s.total = 0;
    s.hearts = 3;
    s.score = 0;
    s.floats = [];
    // Devam ederken önceki öğrencilerin engelleri de sahada olsun
    for (let i = 0; i < from; i++) addObstacles(i);
    s.total = from * PER_STUDENT;
    beginStudent(from);
  };

  const go = () => {
    g.current.halt = false;
    g.current.acc = 0;
    setPhase("play");
  };

  const turn = (d: Dir) => {
    const s = g.current;
    const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
    if (d === last || d === OPP[last] || s.queue.length >= 2) return;
    s.queue.push(d);
  };

  useKeys((k) => {
    const map: Record<string, Dir> = { arrowup: "up", w: "up", arrowdown: "down", s: "down", arrowleft: "left", a: "left", arrowright: "right", d: "right" };
    if (map[k] && phase === "play") turn(map[k]);
    if ((k === " " || k === "enter") && phase === "student") go();
    if ((k === "p" || k === "escape") && (phase === "play" || phase === "paused")) setPhase((p) => (p === "play" ? "paused" : "play"));
  });
  useSwipe(frame, (d) => phase === "play" && turn(d));

  const die = () => {
    const s = g.current;
    s.halt = true;
    sfx.crash();
    s.shake = 0.4;
    burst(s.particles, s.snake[0].x * CELL + CELL / 2, s.snake[0].y * CELL + CELL / 2, C.coral, 30, 220);
    submitBest(s.score);
    setHud({ student: s.student, total: s.total, hearts: s.hearts, score: s.score });
    setDeaths((d) => d + 1);
    setPhase("over");
  };

  const step = () => {
    const s = g.current;
    if (s.queue.length) s.dir = s.queue.shift()!;
    const v = DV[s.dir];
    const head = { x: s.snake[0].x + v.x, y: s.snake[0].y + v.y };
    // Duvar, engel, kendi kuyruğu → oyun biter
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N) return die();
    if (s.obstacles.some((q) => q.x === head.x && q.y === head.y)) return die();
    const body = s.grow > 0 ? s.snake : s.snake.slice(0, -1);
    if (body.some((q) => q.x === head.x && q.y === head.y)) return die();

    s.prev = s.snake.map((p) => ({ ...p }));
    s.snake.unshift(head);
    if (s.grow > 0) s.grow -= 1;
    else s.snake.pop();

    const hit = s.items.find((it) => it.x === head.x && it.y === head.y);
    if (!hit) return;
    const px = head.x * CELL + CELL / 2;
    const py = head.y * CELL + CELL / 2;
    if (hit.correct) {
      sfx.correct();
      s.grow += 1;
      s.got += 1;
      s.total += 1;
      s.score += 100 + s.student * 25;
      burst(s.particles, px, py, C.mint, 18);
      s.floats.push({ x: px, y: py, text: `✓ ${hit.label}`, color: C.mint, life: 0 });
      if (s.got >= PER_STUDENT) {
        if (s.student === ogrenciler.length - 1) {
          s.score += s.hearts * 300;
          s.halt = true;
          sfx.levelUp();
          submitBest(s.score);
          setHud({ student: s.student, total: s.total, hearts: s.hearts, score: s.score });
          setPhase("win");
          return;
        }
        sfx.levelUp();
        s.items = [];
        beginStudent(s.student + 1);
        return;
      }
    } else {
      sfx.wrong();
      s.hearts -= 1;
      s.shake = 0.3;
      burst(s.particles, px, py, C.red, 18);
      s.floats.push({ x: px, y: py, text: `✗ ${hit.label} uymuyor`, color: C.coral, life: 0 });
      if (s.hearts <= 0) return die();
    }
    s.items = [];
    spawnItems();
  };

  useLoop((dt, t) => {
    const s = g.current;
    const c = ctx.current;
    if (!c) return;
    s.t = t;
    if (phase === "play" && !s.halt) {
      // Joystick: baskın eksen yönüne dön (aynı ya da ters yön turn() içinde yok sayılır)
      const j = stick.current;
      if (ctrl === "joystick" && j.active && Math.hypot(j.x, j.y) > STICK_DEAD) turn(Math.abs(j.x) > Math.abs(j.y) ? (j.x > 0 ? "right" : "left") : j.y > 0 ? "down" : "up");
      s.acc += dt;
      const iv = INTERVAL[s.student];
      while (s.acc >= iv) {
        s.acc -= iv;
        step();
        if (s.halt) {
          s.acc = 0;
          break;
        }
      }
      setHud((h) => (h.score !== s.score || h.hearts !== s.hearts || h.total !== s.total ? { student: s.student, total: s.total, hearts: s.hearts, score: s.score } : h));
    }
    draw(c, s, dt, phase === "play" ? Math.min(1, s.acc / INTERVAL[s.student]) : 1);
  }, true);

  const st = ogrenciler[hud.student];

  return (
    <div className="mx-auto max-w-xl space-y-4" ref={frame}>
      <GameFrame
        aspect={`${W}/${H}`}
        canPause={phase === "play" || phase === "paused"}
        paused={phase === "paused"}
        onPause={() => setPhase((p) => (p === "play" ? "paused" : "play"))}
        controls={
          touch
            ? (full) => {
                if (phase !== "play") return null;
                const pad = ctrl === "joystick" ? <Joystick out={stick} side="right" label="Yön" className="relative" /> : <DPad onDir={turn} />;
                return full ? (
                  // Yatayda tahtanın sağındaki boşlukta, dikeyde altta
                  <div className="absolute landscape:right-6 landscape:top-1/2 landscape:-translate-y-1/2 portrait:bottom-6 portrait:left-1/2 portrait:-translate-x-1/2">{pad}</div>
                ) : (
                  <div className="flex justify-center rounded-3xl bg-navy-900 p-3">{pad}</div>
                );
              }
            : undefined
        }
      >
        <canvas ref={ref} className="absolute inset-0 size-full touch-none" />
        {phase === "intro" && (
          <Screen>
            <p className="text-sm font-semibold text-blue-300">5 öğrenci · 25 doğru destek</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Destek Yılanı</h2>
            <p className="max-w-sm text-blue-100/90">
              Sahada her an iki destek var: biri öğrenciye uyuyor, diğeri uymuyor. Doğruyu topla, yılanın uzasın. 3 yanlış hakkın var; duvara, engele ya da
              kendi kuyruğuna çarparsan oyun biter.
            </p>
            <p className="text-sm text-blue-100/70">
              {touch ? "Ekranı kaydır ya da dokunmatik kontrolü kullan" : "Yön tuşları / WASD · telefonda kaydır ya da alttaki tuşları kullan"}
            </p>
            {touch && <CtrlPicker value={ctrl} onChange={setCtrl} />}
            <BigButton onClick={() => start(0)}>Başla</BigButton>
            {best > 0 && <p className="text-sm text-blue-100/70">Rekor: {best}</p>}
          </Screen>
        )}
        {phase === "student" && (
          <Screen>
            <p className="text-sm font-semibold text-blue-300">
              Öğrenci {hud.student + 1} / {ogrenciler.length}
            </p>
            <div className="grid size-20 place-items-center rounded-full bg-gradient-to-br from-mint to-blue-500 text-4xl font-semibold">{st.ad[0]}</div>
            <h2 className="text-3xl font-semibold">{st.ad}</h2>
            <p className="rounded-full bg-white/10 px-4 py-1.5 text-lg">{st.ihtiyac}</p>
            <p className="max-w-sm text-sm text-blue-100/80">{st.ad} için uygun 5 desteği topla.</p>
            <BigButton onClick={go}>Hadi!</BigButton>
          </Screen>
        )}
        {phase === "paused" && (
          <Screen>
            <h2 className="text-3xl font-semibold">Duraklatıldı</h2>
            <BigButton onClick={() => setPhase("play")}>Devam et</BigButton>
          </Screen>
        )}
        {(phase === "over" || phase === "win") && (
          <Screen>
            <h2 className="text-3xl font-semibold">{phase === "win" ? "Beş öğrencinin de desteği hazır!" : "Oyun bitti"}</h2>
            <p className="text-lg">
              Doğru destek: <b>{hud.total} / 25</b>
            </p>
            <p className="text-lg">
              Puan: <b>{hud.score}</b> · Rekor: <b>{Math.max(best, hud.score)}</b>
            </p>
            <ScorePanel
              game="destek-yilani"
              score={hud.score}
              blocked={continued ? "Kaldığın öğrenciden devam ettiğin için bu skor tabloya yazılamaz. Tabloya girmek için baştan başla." : undefined}
            />
            <div className="flex flex-wrap justify-center gap-3">
              <BigButton onClick={() => start(0)}>{phase === "win" ? "Yeniden oyna" : "Baştan başla"}</BigButton>
              {phase === "over" && hud.student > 0 && deaths >= CONTINUE_AFTER && (
                <BigButton tone="ghost" onClick={() => start(hud.student)}>
                  {ogrenciler[hud.student].ad} ile devam et
                </BigButton>
              )}
            </div>
            {phase === "over" && hud.student > 0 && deaths >= CONTINUE_AFTER && (
              <p className="max-w-sm text-xs text-blue-100/60">Kaldığın öğrenciden devam edersen skorun tabloya yazılmaz.</p>
            )}
          </Screen>
        )}
      </GameFrame>
    </div>
  );
}

/** Dokunmatik kontrol seçimi: yön tuşları ya da joystick */
function CtrlPicker({ value, onChange }: { value: Ctrl; onChange: (c: Ctrl) => void }) {
  const opt = (c: Ctrl, label: string) => (
    <button
      type="button"
      aria-pressed={value === c}
      onClick={() => onChange(c)}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${value === c ? "bg-white text-navy-900" : "text-white/80 hover:bg-white/10"}`}
    >
      {label}
    </button>
  );
  return (
    <div role="group" aria-label="Dokunmatik kontrol" className="flex items-center gap-1 rounded-full bg-white/10 p-1 ring-1 ring-white/20">
      {opt("dpad", "Yön tuşları")}
      {opt("joystick", "Joystick")}
    </div>
  );
}

/* ------------------------------------------------------------------ */
type S = {
  snake: P[];
  prev: P[];
  dir: Dir;
  items: Item[];
  obstacles: P[];
  student: number;
  got: number;
  total: number;
  hearts: number;
  score: number;
  floats: Float[];
  particles: Particle[];
  shake: number;
  t: number;
};

function draw(c: CanvasRenderingContext2D, s: S, dt: number, p: number) {
  c.save();
  if (s.shake > 0) {
    s.shake -= dt;
    c.translate((Math.random() - 0.5) * 30 * s.shake, (Math.random() - 0.5) * 30 * s.shake);
  }
  // Panel
  const pg = c.createLinearGradient(0, 0, W, 0);
  pg.addColorStop(0, C.navy);
  pg.addColorStop(1, C.navyMid);
  c.fillStyle = pg;
  c.fillRect(-20, -20, W + 40, PANEL + 20);
  const st = ogrenciler[s.student];
  // Avatar
  const ag = c.createLinearGradient(20, 20, 80, 80);
  ag.addColorStop(0, C.mint);
  ag.addColorStop(1, C.blue);
  c.fillStyle = ag;
  c.beginPath();
  c.arc(52, 50, 30, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = C.white;
  c.font = FONT(30);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(st.ad[0], 52, 51);
  c.textAlign = "left";
  c.font = FONT(22);
  c.fillText(st.ad, 96, 34);
  c.font = FONT(16, 400);
  c.fillStyle = "rgba(255,255,255,0.8)";
  c.fillText(st.ihtiyac, 96, 60);
  // İlerleme noktaları
  for (let i = 0; i < PER_STUDENT; i++) {
    c.fillStyle = i < s.got ? C.mint : "rgba(255,255,255,0.18)";
    c.beginPath();
    c.arc(102 + i * 20, 84, 6, 0, Math.PI * 2);
    c.fill();
  }
  c.textAlign = "right";
  c.font = FONT(18);
  c.fillStyle = C.coral;
  c.fillText("♥".repeat(Math.max(0, s.hearts)) + "♡".repeat(Math.max(0, 3 - s.hearts)), W - 20, 34);
  c.fillStyle = C.white;
  c.font = FONT(15);
  c.fillText(`${s.total}/25 · ${s.score} puan`, W - 20, 62);

  // Saha
  c.translate(0, PANEL);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      c.fillStyle = (x + y) % 2 ? "#1f2547" : "#232a4f";
      c.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
  c.strokeStyle = "rgba(188,200,246,0.35)";
  c.lineWidth = 3;
  c.strokeRect(1.5, 1.5, W - 3, N * CELL - 3);

  // Engeller
  for (const o of s.obstacles) {
    rr(c, o.x * CELL + 2, o.y * CELL + 2, CELL - 4, CELL - 4, 6);
    c.fillStyle = C.lavender;
    c.fill();
    c.strokeStyle = "rgba(22,27,51,0.35)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(o.x * CELL + 6, o.y * CELL + CELL - 6);
    c.lineTo(o.x * CELL + CELL - 6, o.y * CELL + 6);
    c.stroke();
  }

  // Destekler
  for (const it of s.items) {
    const cx = it.x * CELL + CELL / 2;
    const cy = it.y * CELL + CELL / 2;
    const pulse = 1 + Math.sin(s.t * 5 + it.x) * 0.08;
    const pop = Math.min(1, (s.t - it.born) * 4);
    c.save();
    c.translate(cx, cy);
    c.scale(pulse * pop, pulse * pop);
    c.shadowColor = C.butter;
    c.shadowBlur = 14;
    rr(c, -12, -12, 24, 24, 7);
    c.fillStyle = C.butter;
    c.fill();
    c.restore();
    c.fillStyle = C.navyDeep;
    c.font = FONT(16);
    c.textAlign = "center";
    c.fillText("?", cx, cy + 1);
    // Etiket
    c.font = FONT(17);
    const tw = c.measureText(it.label).width + 20;
    let lx = cx - tw / 2;
    lx = Math.max(4, Math.min(W - tw - 4, lx));
    const ly = it.y < 2 ? cy + 18 : cy - 46;
    c.globalAlpha = pop;
    rr(c, lx, ly, tw, 28, 14);
    c.fillStyle = "rgba(255,255,255,0.96)";
    c.fill();
    c.fillStyle = C.navyDeep;
    c.fillText(it.label, lx + tw / 2, ly + 14.5);
    c.globalAlpha = 1;
  }

  // Yılan (adımlar arasında yumuşak geçiş)
  const n = s.snake.length;
  for (let i = n - 1; i >= 0; i--) {
    const cur = s.snake[i];
    const pr = s.prev[i] ?? cur;
    const x = (pr.x + (cur.x - pr.x) * p) * CELL + CELL / 2;
    const y = (pr.y + (cur.y - pr.y) * p) * CELL + CELL / 2;
    const k = i / Math.max(1, n - 1);
    c.fillStyle = mix(C.mint, C.blue, k);
    c.beginPath();
    c.arc(x, y, i === 0 ? 14 : 12.5 - k * 3, 0, Math.PI * 2);
    c.fill();
    if (i === 0) {
      const v = DV[s.dir];
      const ex = -v.y * 6;
      const ey = v.x * 6;
      for (const sgn of [1, -1]) {
        c.fillStyle = C.white;
        c.beginPath();
        c.arc(x + v.x * 5 + ex * sgn, y + v.y * 5 + ey * sgn, 4, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = C.navyDeep;
        c.beginPath();
        c.arc(x + v.x * 6.5 + ex * sgn, y + v.y * 6.5 + ey * sgn, 2, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  stepParticles(c, s.particles, dt);
  for (let i = s.floats.length - 1; i >= 0; i--) {
    const f = s.floats[i];
    f.life += dt;
    if (f.life > 1.6) {
      s.floats.splice(i, 1);
      continue;
    }
    c.globalAlpha = Math.min(1, 1.6 - f.life);
    c.font = FONT(16);
    c.textAlign = "center";
    const fx = Math.max(90, Math.min(W - 90, f.x));
    c.lineWidth = 4;
    c.strokeStyle = C.navyDeep;
    c.strokeText(f.text, fx, f.y - 20 - f.life * 26);
    c.fillStyle = f.color;
    c.fillText(f.text, fx, f.y - 20 - f.life * 26);
    c.globalAlpha = 1;
  }
  c.restore();
}

function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) + ((((pb >> sh) & 255) - ((pa >> sh) & 255)) * t));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
