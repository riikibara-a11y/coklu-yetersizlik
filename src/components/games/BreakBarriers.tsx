"use client";
/* eslint-disable react-hooks/immutability -- oyun durumu ref'lerde tutulur ve her karede değiştirilir */

import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/ContentProvider";
import { bolumler, type Engel } from "@/data/oyunlar/engeli-kir";
import { sfx } from "@/lib/sfx";
import { ScorePanel } from "./Leaderboard";
import { BigButton, burst, C, FONT, GameFrame, rr, Screen, stepParticles, useBest, useCanvas, useKeys, useLoop, type Particle } from "./engine";

const W = 800;
const H = 560;
const COLS = 10;
const GAP = 6;
const MARGIN = 28;
const CELL_W = (W - MARGIN * 2 - GAP * (COLS - 1)) / COLS;
const ROW_H = 26;
const TOP = 74;
const PADDLE_Y = H - 46;
const BALL_R = 8;
// Aynı seviyede bu kadar yenilince "o seviyeden devam et" seçeneği açılır
const CONTINUE_AFTER = 2;
const SPEED = [400, 470, 545];

type Brick = { x: number; y: number; w: number; h: number; hp: number; max: number; barrier?: Engel; flash: number };
type Ball = { x: number; y: number; vx: number; vy: number; stuck: boolean; trail: { x: number; y: number }[] };
type DropKind = "wide" | "multi" | "slow" | "pierce" | "life";
type Drop = { x: number; y: number; kind: DropKind };
type Float = { x: number; y: number; text: string; life: number; color: string };

const DROP_STYLE: Record<DropKind, { icon: string; color: string; name: string }> = {
  wide: { icon: "↔", color: C.mint, name: "Geniş raket" },
  multi: { icon: "×3", color: C.lavender, name: "Çoklu top" },
  slow: { icon: "◷", color: C.blueSoft, name: "Yavaş top" },
  pierce: { icon: "⚡", color: C.butter, name: "Delici top" },
  life: { icon: "♥", color: C.coral, name: "+1 can" },
};

function buildLevel(level: number): Brick[] {
  const rows = 5 + level;
  const occupied: boolean[][] = Array.from({ length: rows }, () => Array(COLS).fill(false));
  const bricks: Brick[] = [];
  const cellX = (c: number) => MARGIN + c * (CELL_W + GAP);
  const cellY = (r: number) => TOP + r * (ROW_H + GAP);
  const barrierHp = level + 1;

  // 5 engel taşı (iki hücre genişliğinde), farklı satırlara dağıtılır
  const engeller = bolumler[level].engeller;
  const rowOrder = Array.from({ length: rows }, (_, i) => i).sort(() => Math.random() - 0.5);
  engeller.forEach((e, i) => {
    for (let tries = 0; tries < 50; tries++) {
      const r = rowOrder[(i + tries) % rows];
      const c = Math.floor(Math.random() * (COLS - 1));
      if (!occupied[r][c] && !occupied[r][c + 1]) {
        occupied[r][c] = occupied[r][c + 1] = true;
        bricks.push({ x: cellX(c), y: cellY(r), w: CELL_W * 2 + GAP, h: ROW_H, hp: barrierHp, max: barrierHp, barrier: e, flash: 0 });
        break;
      }
    }
  });

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < COLS; c++) {
      if (occupied[r][c]) continue;
      // Bölüm 2–3'te birkaç boşluk bırak (desen çeşitlensin)
      if (level > 0 && Math.random() < 0.06) continue;
      const roll = Math.random();
      let hp = 1;
      if (level === 1) hp = roll < 0.35 ? 2 : 1;
      if (level === 2) hp = roll < 0.25 ? 3 : roll < 0.65 ? 2 : 1;
      bricks.push({ x: cellX(c), y: cellY(r), w: CELL_W, h: ROW_H, hp, max: hp, flash: 0 });
    }
  return bricks;
}

type Phase = "intro" | "play" | "paused" | "levelDone" | "over" | "win";

export function BreakBarriers() {
  useSiteContent();
  const { ref, ctx } = useCanvas(W, H);
  const [phase, setPhase] = useState<Phase>("intro");
  const [hud, setHud] = useState({ level: 0, score: 0, lives: 3 });
  const [best, submitBest] = useBest("engeli-kir");
  const [cleared, setCleared] = useState<Engel[]>([]);
  // Aynı seviyede CONTINUE_AFTER kez yenilen oyuncuya o seviyeden devam etme seçeneği sunulur
  const [fails, setFails] = useState<number[]>([0, 0, 0]);
  const [continued, setContinued] = useState(false);

  const g = useRef({
    level: 0,
    lives: 3,
    score: 0,
    bricks: [] as Brick[],
    balls: [] as Ball[],
    drops: [] as Drop[],
    floats: [] as Float[],
    particles: [] as Particle[],
    paddle: { x: W / 2, w: 120 },
    target: W / 2,
    fx: { wide: 0, slow: 0, pierce: 0 },
    shake: 0,
    broken: [] as Engel[],
    t: 0,
    halt: false,
    direct: false,
    kv: 0,
  });

  const newBall = (): Ball => ({ x: g.current.paddle.x, y: PADDLE_Y - BALL_R - 2, vx: 0, vy: 0, stuck: true, trail: [] });

  const startLevel = useCallback((level: number, fresh: boolean, cont = false) => {
    const s = g.current;
    if (fresh) setContinued(cont);
    s.level = level;
    if (fresh) {
      s.lives = 3;
      s.score = 0;
    }
    s.bricks = buildLevel(level);
    s.balls = [newBall()];
    s.drops = [];
    s.floats = [];
    s.fx = { wide: 0, slow: 0, pierce: 0 };
    s.broken = [];
    s.halt = false;
    setHud({ level, score: s.score, lives: s.lives });
    setPhase("play");
  }, []);

  const launch = () => {
    const s = g.current;
    s.balls.forEach((b) => {
      if (!b.stuck) return;
      b.stuck = false;
      const a = (-90 + (Math.random() * 30 - 15)) * (Math.PI / 180);
      const sp = SPEED[s.level];
      b.vx = Math.cos(a) * sp;
      b.vy = Math.sin(a) * sp;
      sfx.bounce();
    });
  };

  const keys = useKeys((k) => {
    if (k === " " && phase === "play") launch();
    if ((k === "p" || k === "escape") && (phase === "play" || phase === "paused")) setPhase((p) => (p === "play" ? "paused" : "play"));
  });

  // Fare / dokunmatik ile raket
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const set = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      g.current.target = ((e.clientX - r.left) / r.width) * W;
      g.current.direct = true;
    };
    // Fare tuvalden çıksa bile raket takip etsin. Dokunmada tüm oyun çerçevesi (tam ekrandaki
    // kenar boşlukları dahil) kullanılır: parmak topu ve tuğlaları kapatmadan raketi sürebilir
    const pad = (cv.closest(".game-frame") as HTMLElement | null) ?? cv;
    const winMove = (e: PointerEvent) => e.pointerType === "mouse" && set(e);
    const touchMove = (e: PointerEvent) => e.pointerType !== "mouse" && set(e);
    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("button, [data-game-screen]")) return;
      set(e);
      if (phase === "play") launch();
    };
    window.addEventListener("pointermove", winMove);
    pad.addEventListener("pointermove", touchMove);
    pad.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("pointermove", winMove);
      pad.removeEventListener("pointermove", touchMove);
      pad.removeEventListener("pointerdown", down);
    };
  });

  const applyDrop = (kind: DropKind) => {
    const s = g.current;
    sfx.power();
    if (kind === "wide") s.fx.wide = 12;
    if (kind === "slow") s.fx.slow = 8;
    if (kind === "pierce") s.fx.pierce = 6;
    if (kind === "life") s.lives = Math.min(5, s.lives + 1);
    if (kind === "multi") {
      const src = s.balls.find((b) => !b.stuck) ?? s.balls[0];
      if (src) {
        const sp = Math.hypot(src.vx, src.vy) || SPEED[s.level];
        for (const off of [-0.45, 0.45]) {
          const a = Math.atan2(src.vy || -1, src.vx) + off;
          s.balls.push({ x: src.x, y: src.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, stuck: false, trail: [] });
        }
      }
    }
    s.floats.push({ x: s.paddle.x, y: PADDLE_Y - 30, text: DROP_STYLE[kind].name, life: 0, color: DROP_STYLE[kind].color });
    s.score += 50;
  };

  const hitBrick = (br: Brick) => {
    const s = g.current;
    br.hp -= 1;
    br.flash = 0.15;
    if (br.hp > 0) {
      sfx.bounce();
      return;
    }
    s.bricks.splice(s.bricks.indexOf(br), 1);
    burst(s.particles, br.x + br.w / 2, br.y + br.h / 2, br.barrier ? C.coral : br.max === 3 ? C.peach : br.max === 2 ? C.lavender : C.blueSoft, br.barrier ? 26 : 10);
    if (br.barrier) {
      sfx.boom();
      s.score += 150 * (s.level + 1);
      s.broken.push(br.barrier);
      s.floats.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, text: `✓ ${br.barrier.cozum}`, life: 0, color: C.mint });
      // 1. bölümde yavaş top yok; 2 ve 3. bölümde hepsi var
      const kinds: DropKind[] = s.level === 0 ? ["wide", "multi", "multi", "pierce"] : ["wide", "multi", "slow", "pierce"];
      // Can: 1. bölümde %15, 2 ve 3. bölümde %30 ihtimal
      const kind: DropKind = Math.random() < (s.level === 0 ? 0.15 : 0.3) ? "life" : kinds[Math.floor(Math.random() * kinds.length)];
      s.drops.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind });
    } else {
      sfx.hit();
      s.score += 10 * br.max;
      // Sağlam taşlardan da arada bir can düşer (2 ve 3. bölüm)
      if (s.level > 0 && br.max > 1 && Math.random() < 0.05) s.drops.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind: "life" });
    }
  };

  useLoop((dt, t) => {
    const s = g.current;
    const c = ctx.current;
    if (!c) return;
    s.t = t;

    if (phase === "play" && !s.halt) {
      // Efekt süreleri
      s.fx.wide = Math.max(0, s.fx.wide - dt);
      s.fx.slow = Math.max(0, s.fx.slow - dt);
      s.fx.pierce = Math.max(0, s.fx.pierce - dt);

      // Raket
      const k = keys.current;
      // Klavye: hızlanarak ilerler (en fazla 1100 px/sn), bırakınca hemen durur
      const dir = (k.has("arrowright") || k.has("d") ? 1 : 0) - (k.has("arrowleft") || k.has("a") ? 1 : 0);
      if (dir) {
        s.direct = false;
        s.kv = Math.sign(s.kv) === dir ? Math.min(1100, Math.abs(s.kv) + 4200 * dt) * dir : 520 * dir;
        s.target = s.paddle.x + s.kv * dt;
      } else s.kv = 0;
      const wantW = s.fx.wide > 0 ? 190 : 120 - s.level * 8;
      s.paddle.w += (wantW - s.paddle.w) * Math.min(1, dt * 10);
      s.target = Math.max(s.paddle.w / 2, Math.min(W - s.paddle.w / 2, s.target));
      // Fare ve klavye doğrudan; gecikme yok
      s.paddle.x = s.target;

      // Toplar
      const speedMul = s.fx.slow > 0 ? 0.65 : 1;
      for (let bi = s.balls.length - 1; bi >= 0; bi--) {
        const b = s.balls[bi];
        if (b.stuck) {
          b.x = s.paddle.x;
          b.y = PADDLE_Y - BALL_R - 2;
          continue;
        }
        const steps = Math.ceil((Math.hypot(b.vx, b.vy) * speedMul * dt) / (BALL_R * 0.8));
        const sdt = (dt * speedMul) / steps;
        for (let st = 0; st < steps; st++) {
          b.x += b.vx * sdt;
          b.y += b.vy * sdt;
          if (b.x < BALL_R) {
            b.x = BALL_R;
            b.vx = Math.abs(b.vx);
            sfx.bounce();
          }
          if (b.x > W - BALL_R) {
            b.x = W - BALL_R;
            b.vx = -Math.abs(b.vx);
            sfx.bounce();
          }
          if (b.y < 56 + BALL_R) {
            b.y = 56 + BALL_R;
            b.vy = Math.abs(b.vy);
            sfx.bounce();
          }
          // Raket
          const pw = s.paddle.w;
          if (b.vy > 0 && b.y + BALL_R >= PADDLE_Y && b.y + BALL_R <= PADDLE_Y + 16 && Math.abs(b.x - s.paddle.x) <= pw / 2 + BALL_R) {
            const rel = (b.x - s.paddle.x) / (pw / 2);
            const ang = (rel * 62 - 90) * (Math.PI / 180);
            const sp = Math.min(Math.hypot(b.vx, b.vy) * 1.015, SPEED[s.level] * 1.5);
            b.vx = Math.cos(ang) * sp;
            b.vy = Math.sin(ang) * sp;
            b.y = PADDLE_Y - BALL_R;
            sfx.bounce();
          }
          // Taşlar
          for (const br of s.bricks) {
            const nx = Math.max(br.x, Math.min(b.x, br.x + br.w));
            const ny = Math.max(br.y, Math.min(b.y, br.y + br.h));
            const dx = b.x - nx;
            const dy = b.y - ny;
            if (dx * dx + dy * dy <= BALL_R * BALL_R) {
              if (s.fx.pierce <= 0) {
                const ox = Math.min(Math.abs(b.x - br.x), Math.abs(b.x - (br.x + br.w)));
                const oy = Math.min(Math.abs(b.y - br.y), Math.abs(b.y - (br.y + br.h)));
                if (ox < oy && (b.x < br.x || b.x > br.x + br.w)) b.vx = -b.vx;
                else b.vy = -b.vy;
                b.x += b.vx * sdt;
                b.y += b.vy * sdt;
              } else br.hp = 1;
              hitBrick(br);
              break;
            }
          }
        }
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 10) b.trail.shift();
        if (b.y > H + 20) s.balls.splice(bi, 1);
      }

      // Top kalmadı: can kaybı
      if (s.balls.length === 0) {
        s.lives -= 1;
        s.shake = 0.35;
        sfx.wrong();
        if (s.lives <= 0) {
          s.halt = true;
          submitBest(s.score);
          setHud({ level: s.level, score: s.score, lives: 0 });
          setFails((f) => f.map((v, i) => (i === s.level ? v + 1 : v)));
          setPhase("over");
        } else {
          s.balls = [newBall()];
          s.fx = { wide: 0, slow: 0, pierce: 0 };
        }
      }

      // Düşen güçlendirmeler
      for (let i = s.drops.length - 1; i >= 0; i--) {
        const d = s.drops[i];
        d.y += 150 * dt;
        if (d.y > PADDLE_Y - 12 && d.y < PADDLE_Y + 18 && Math.abs(d.x - s.paddle.x) < s.paddle.w / 2 + 18) {
          applyDrop(d.kind);
          s.drops.splice(i, 1);
        } else if (d.y > H + 20) s.drops.splice(i, 1);
      }

      // Bölüm bitti
      if (s.bricks.length === 0) {
        s.halt = true;
        s.score += 400 * (s.level + 1) + s.lives * 100;
        sfx.levelUp();
        setCleared([...s.broken]);
        submitBest(s.score);
        setPhase(s.level === bolumler.length - 1 ? "win" : "levelDone");
      }
      setHud((h) => (h.score !== s.score || h.lives !== s.lives || h.level !== s.level ? { level: s.level, score: s.score, lives: s.lives } : h));
    }

    draw(c, s, dt, phase === "play");
  }, true);

  return (
    <div className="space-y-4">
      <GameFrame aspect={`${W}/${H}`} canPause={phase === "play" || phase === "paused"} paused={phase === "paused"} onPause={() => setPhase((p) => (p === "play" ? "paused" : "play"))}>
        <canvas ref={ref} className="absolute inset-0 size-full cursor-none touch-none" />
        {phase === "intro" && (
          <Screen>
            <p className="text-sm font-semibold text-blue-300">3 bölüm · 15 engel</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Engeli Kır</h2>
            <p className="max-w-md text-blue-100/90">
              Engel kişide değil, ortamda. Kırmızı taşlar ortamdaki engeller; onları kırınca çözüm ortaya çıkar ve bir güçlendirme düşer.
            </p>
            <p className="text-sm text-blue-100/70">Fare, parmak ya da ← → ile raketi oynat · Tıkla / boşluk ile topu fırlat</p>
            <BigButton onClick={() => startLevel(0, true)}>Başla</BigButton>
            {best > 0 && <p className="text-sm text-blue-100/70">Rekor: {best}</p>}
          </Screen>
        )}
        {phase === "paused" && (
          <Screen>
            <h2 className="text-3xl font-semibold">Duraklatıldı</h2>
            <BigButton onClick={() => setPhase("play")}>Devam et</BigButton>
          </Screen>
        )}
        {(phase === "levelDone" || phase === "win") && (
          <Screen>
            <p className="text-sm font-semibold text-mint">{bolumler[hud.level].ad} tamamlandı</p>
            <h2 className="text-3xl font-semibold">{phase === "win" ? "Tüm engeller kalktı!" : "Ortam değişti"}</h2>
            <ul className="grid max-w-lg gap-1.5 text-left sm:grid-cols-2">
              {cleared.map((e) => (
                <li key={e.engel} className="rounded-xl bg-white/10 px-3 py-2 text-sm">
                  <span className="text-blue-100/60 line-through">{e.engel}</span>
                  <span className="block font-semibold text-mint">✓ {e.cozum}</span>
                </li>
              ))}
            </ul>
            <p className="text-lg">
              Puan: <b>{hud.score}</b>
            </p>
            {phase === "win" && (
              <ScorePanel game="engeli-kir" score={hud.score} blocked={continued ? "Kaldığın seviyeden devam ettiğin için bu skor tabloya yazılamaz. Tabloya girmek için baştan başla." : undefined} />
            )}
            {phase === "win" ? (
              <BigButton onClick={() => startLevel(0, true)}>Yeniden oyna</BigButton>
            ) : (
              <BigButton onClick={() => startLevel(hud.level + 1, false)}>{bolumler[hud.level + 1].ad} →</BigButton>
            )}
          </Screen>
        )}
        {phase === "over" && (
          <Screen>
            <h2 className="text-3xl font-semibold">Oyun bitti</h2>
            <p className="text-lg">
              Puan: <b>{hud.score}</b> · Rekor: <b>{best}</b>
            </p>
            <ScorePanel game="engeli-kir" score={hud.score} blocked={continued ? "Kaldığın seviyeden devam ettiğin için bu skor tabloya yazılamaz. Tabloya girmek için baştan başla." : undefined} />
            <div className="flex flex-wrap justify-center gap-3">
              <BigButton onClick={() => startLevel(0, true)}>Baştan başla</BigButton>
              {hud.level > 0 && fails[hud.level] >= CONTINUE_AFTER && (
                <BigButton tone="ghost" onClick={() => startLevel(hud.level, true, true)}>
                  {hud.level + 1}. seviyeden devam et
                </BigButton>
              )}
            </div>
            {hud.level > 0 && fails[hud.level] >= CONTINUE_AFTER && (
              <p className="max-w-sm text-xs text-blue-100/60">Kaldığın seviyeden devam edersen skorun tabloya yazılmaz.</p>
            )}
          </Screen>
        )}
      </GameFrame>
      <div className="flex flex-wrap gap-2 text-sm">
        {(Object.keys(DROP_STYLE) as DropKind[]).map((k) => (
          <span key={k} className="chip bg-tint text-heading">
            <span className="grid size-5 place-items-center rounded-full text-xs font-semibold text-navy-900" style={{ background: DROP_STYLE[k].color }}>
              {DROP_STYLE[k].icon}
            </span>
            {DROP_STYLE[k].name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Çizim                                                               */
/* ------------------------------------------------------------------ */
type State = {
  level: number;
  lives: number;
  score: number;
  bricks: Brick[];
  balls: Ball[];
  drops: Drop[];
  floats: Float[];
  particles: Particle[];
  paddle: { x: number; w: number };
  fx: { wide: number; slow: number; pierce: number };
  shake: number;
  t: number;
};

function draw(c: CanvasRenderingContext2D, s: State, dt: number, live: boolean) {
  c.save();
  if (s.shake > 0) {
    s.shake -= dt;
    c.translate((Math.random() - 0.5) * 12 * s.shake * 3, (Math.random() - 0.5) * 12 * s.shake * 3);
  }

  // Arka plan
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#1b2142");
  bg.addColorStop(1, C.navyDeep);
  c.fillStyle = bg;
  c.fillRect(-20, -20, W + 40, H + 40);
  c.fillStyle = "rgba(188,200,246,0.06)";
  for (let x = 20; x < W; x += 40) for (let y = 70; y < H; y += 40) c.fillRect(x, y, 2, 2);

  // Üst bilgi şeridi
  c.fillStyle = "rgba(255,255,255,0.05)";
  c.fillRect(0, 0, W, 52);
  c.fillStyle = C.white;
  c.font = FONT(18);
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText(`Puan ${s.score}`, 20, 27);
  c.fillStyle = C.coral;
  c.fillText("♥".repeat(Math.max(0, s.lives)), 150, 27);
  c.fillStyle = "rgba(255,255,255,0.75)";
  c.font = FONT(15);
  c.textAlign = "center";
  c.fillText(bolumler[s.level].ad, W / 2 + 40, 27);

  // Taşlar
  for (const br of s.bricks) {
    const base = br.barrier ? C.coral : br.max === 3 ? C.peach : br.max === 2 ? C.lavender : C.blueSoft;
    const grd = c.createLinearGradient(0, br.y, 0, br.y + br.h);
    grd.addColorStop(0, br.flash > 0 ? "#fff" : base);
    grd.addColorStop(1, br.flash > 0 ? base : shade(base, -0.18));
    br.flash = Math.max(0, br.flash - dt);
    rr(c, br.x, br.y, br.w, br.h, 7);
    c.fillStyle = grd;
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.35)";
    rr(c, br.x + 4, br.y + 3, br.w - 8, 4, 2);
    c.fill();
    // Çatlaklar
    if (br.hp < br.max) {
      c.strokeStyle = "rgba(22,27,51,0.55)";
      c.lineWidth = 1.5;
      c.beginPath();
      const cx = br.x + br.w * 0.4;
      c.moveTo(cx, br.y + 2);
      c.lineTo(cx + 6, br.y + 11);
      c.lineTo(cx - 3, br.y + 17);
      c.lineTo(cx + 4, br.y + br.h - 2);
      if (br.max - br.hp > 1) {
        c.moveTo(br.x + br.w * 0.72, br.y + 2);
        c.lineTo(br.x + br.w * 0.66, br.y + 14);
        c.lineTo(br.x + br.w * 0.75, br.y + br.h - 2);
      }
      c.stroke();
    }
    if (br.barrier) {
      c.fillStyle = C.navyDeep;
      c.font = FONT(13);
      c.textAlign = "center";
      c.fillText(br.barrier.engel, br.x + br.w / 2, br.y + br.h / 2 + 1);
    }
  }

  // Düşen güçlendirmeler
  for (const d of s.drops) {
    const st = DROP_STYLE[d.kind];
    c.save();
    c.shadowColor = st.color;
    c.shadowBlur = 16;
    rr(c, d.x - 22, d.y - 13, 44, 26, 13);
    c.fillStyle = st.color;
    c.fill();
    c.restore();
    c.fillStyle = C.navyDeep;
    c.font = FONT(15);
    c.textAlign = "center";
    c.fillText(st.icon, d.x, d.y + 1);
  }

  // Raket
  const pw = s.paddle.w;
  c.save();
  c.shadowColor = s.fx.wide > 0 ? C.mint : C.blue;
  c.shadowBlur = 20;
  const pg = c.createLinearGradient(s.paddle.x - pw / 2, 0, s.paddle.x + pw / 2, 0);
  pg.addColorStop(0, C.mint);
  pg.addColorStop(1, C.blue);
  rr(c, s.paddle.x - pw / 2, PADDLE_Y, pw, 14, 7);
  c.fillStyle = pg;
  c.fill();
  c.restore();

  // Toplar
  for (const b of s.balls) {
    const col = s.fx.pierce > 0 ? C.butter : C.white;
    b.trail.forEach((p, i) => {
      c.globalAlpha = (i / b.trail.length) * 0.35;
      c.fillStyle = col;
      c.beginPath();
      c.arc(p.x, p.y, BALL_R * (i / b.trail.length), 0, Math.PI * 2);
      c.fill();
    });
    c.globalAlpha = 1;
    c.save();
    c.shadowColor = col;
    c.shadowBlur = 18;
    c.fillStyle = col;
    c.beginPath();
    c.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  stepParticles(c, s.particles, dt);

  // Yüzen yazılar
  for (let i = s.floats.length - 1; i >= 0; i--) {
    const f = s.floats[i];
    f.life += dt;
    if (f.life > 1.8) {
      s.floats.splice(i, 1);
      continue;
    }
    c.globalAlpha = Math.min(1, 2 - f.life);
    c.font = FONT(17);
    c.textAlign = "center";
    c.lineWidth = 4;
    c.strokeStyle = C.navyDeep;
    c.strokeText(f.text, f.x, f.y - f.life * 30);
    c.fillStyle = f.color;
    c.fillText(f.text, f.x, f.y - f.life * 30);
    c.globalAlpha = 1;
  }

  // Etkin güçlendirme göstergeleri
  let ix = W - 20;
  (["pierce", "slow", "wide"] as const).forEach((k) => {
    const v = s.fx[k];
    if (v <= 0) return;
    const st = DROP_STYLE[k];
    c.fillStyle = st.color;
    c.font = FONT(13);
    c.textAlign = "right";
    c.fillText(`${st.icon} ${Math.ceil(v)}s`, ix, H - 14);
    ix -= 70;
  });

  // Başlatma ipucu
  if (live && s.balls.some((b) => b.stuck)) {
    c.globalAlpha = 0.6 + Math.sin(s.t * 5) * 0.3;
    c.fillStyle = C.white;
    c.font = FONT(16);
    c.textAlign = "center";
    c.fillText("Fırlatmak için tıkla ya da boşluk tuşuna bas", W / 2, H - 90);
    c.globalAlpha = 1;
  }
  c.restore();
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
