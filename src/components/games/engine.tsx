"use client";
/* eslint-disable react-hooks/immutability -- joystick değeri, oyun döngüsünün okuduğu ref'e yazılır */

import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSettings } from "@/components/A11yProvider";

/* ------------------------------------------------------------------ */
/* Renkler (sitenin pastel paletiyle uyumlu)                          */
/* ------------------------------------------------------------------ */
export const C = {
  navy: "#232a4d",
  navyDeep: "#161b33",
  navyMid: "#343d68",
  blue: "#6d84e3",
  blueDeep: "#4c63c9",
  blueSoft: "#bcc8f6",
  peach: "#f6b89c",
  coral: "#f08a7e",
  red: "#e0566a",
  mint: "#93d3be",
  mintDeep: "#4fae8f",
  lavender: "#c3b4ef",
  butter: "#f4d985",
  white: "#ffffff",
  ink: "#1d2236",
};

/* ------------------------------------------------------------------ */
/* Canvas: mantıksal boyut sabit, ekrana göre ölçeklenir, keskin çizer */
/* ------------------------------------------------------------------ */
export function useCanvas(w: number, h: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = cv.clientWidth || w;
      const scale = (cssW / w) * dpr;
      cv.width = Math.round(w * scale);
      cv.height = Math.round(h * scale);
      const ctx = cv.getContext("2d");
      if (ctx) {
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.imageSmoothingEnabled = true;
      }
      ctxRef.current = ctx;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [w, h]);

  return { ref, ctx: ctxRef };
}

/** requestAnimationFrame döngüsü; dt saniye cinsinden, en fazla 1/20 sn. */
export function useLoop(fn: (dt: number, t: number) => void, active: boolean) {
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      fnRef.current(dt, now / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

/** Klavye: basılı tuşlar kümesi + tek seferlik basma olayı. */
export function useKeys(onPress?: (key: string, e: KeyboardEvent) => void, enabled = true) {
  const down = useRef(new Set<string>());
  const pressRef = useRef(onPress);
  useEffect(() => {
    pressRef.current = onPress;
  });
  useEffect(() => {
    if (!enabled) return;
    const kd = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
      if (!down.current.has(k)) pressRef.current?.(k, e);
      down.current.add(k);
    };
    const ku = (e: KeyboardEvent) => down.current.delete(e.key.toLowerCase());
    const blur = () => down.current.clear();
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", blur);
    };
  }, [enabled]);
  return down;
}

/** Kaydırma (swipe) algılama. */
export function useSwipe(target: React.RefObject<HTMLElement | null>, onSwipe: (dir: "up" | "down" | "left" | "right") => void, onTap?: () => void) {
  const cb = useRef(onSwipe);
  const tapCb = useRef(onTap);
  useEffect(() => {
    cb.current = onSwipe;
    tapCb.current = onTap;
  });
  useEffect(() => {
    const el = target.current;
    if (!el) return;
    let sx = 0,
      sy = 0,
      st = 0,
      fired = false;
    const s = (e: TouchEvent) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      st = performance.now();
      fired = false;
    };
    const m = (e: TouchEvent) => {
      if (fired) return;
      const dx = e.touches[0].clientX - sx;
      const dy = e.touches[0].clientY - sy;
      if (Math.hypot(dx, dy) > 28) {
        fired = true;
        e.preventDefault();
        cb.current(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
      }
    };
    const end = () => {
      if (!fired && performance.now() - st < 250) tapCb.current?.();
    };
    el.addEventListener("touchstart", s, { passive: true });
    el.addEventListener("touchmove", m, { passive: false });
    el.addEventListener("touchend", end);
    return () => {
      el.removeEventListener("touchstart", s);
      el.removeEventListener("touchmove", m);
      el.removeEventListener("touchend", end);
    };
  }, [target]);
}

/* ------------------------------------------------------------------ */
/* Rekor                                                               */
/* ------------------------------------------------------------------ */
export function useBest(key: string) {
  const [best, setBest] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposundan tek seferlik okuma
    setBest(Number(localStorage.getItem(`cy-best-${key}`) || 0));
  }, [key]);
  const submit = useCallback(
    (score: number) => {
      setBest((b) => {
        if (score > b) {
          try {
            localStorage.setItem(`cy-best-${key}`, String(score));
          } catch {}
          return score;
        }
        return b;
      });
    },
    [key],
  );
  return [best, submit] as const;
}

/* ------------------------------------------------------------------ */
/* Çizim yardımcıları                                                  */
/* ------------------------------------------------------------------ */
export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  const top = y - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, top + i * lh));
  return lines.length;
}

// Canvas CSS değişkenlerini çözemez: sayfanın gerçek font ailesini bir kez okuyup kullan.
let family = "";
const fontFamily = () => {
  if (!family && typeof document !== "undefined") family = getComputedStyle(document.body).fontFamily || "sans-serif";
  return family || "sans-serif";
};
export const FONT = (size: number, weight = 700) => `${weight} ${size}px ${fontFamily()}`;

/* Parçacıklar */
export type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number };
export function burst(list: Particle[], x: number, y: number, color: string, n = 14, speed = 160) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.3 + Math.random() * 0.9);
    list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.4 + Math.random() * 0.4, color, size: 2 + Math.random() * 3.5 });
  }
}
export function stepParticles(ctx: CanvasRenderingContext2D, list: Particle[], dt: number) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life += dt;
    if (p.life >= p.max) {
      list.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    ctx.globalAlpha = 1 - p.life / p.max;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/* Arayüz parçaları                                                    */
/* ------------------------------------------------------------------ */

/** Oyun çerçevesi: tam ekran, ses ve duraklat düğmeleri. */
export function GameFrame({
  children,
  onPause,
  paused,
  canPause,
  aspect,
}: {
  children: React.ReactNode;
  onPause?: () => void;
  paused?: boolean;
  canPause?: boolean;
  aspect: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const { settings, update } = useSettings();

  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void box.current?.requestFullscreen?.();
  };

  const btn = "grid size-10 place-items-center rounded-full bg-navy-950/55 text-white ring-1 ring-white/20 backdrop-blur hover:bg-navy-950/75";

  return (
    <div
      ref={box}
      className={`relative mx-auto w-full select-none overflow-hidden rounded-3xl bg-navy-950 shadow-2xl ring-1 ring-navy-800 ${full ? "flex items-center justify-center rounded-none" : ""}`}
      style={{ touchAction: "none" }}
    >
      <div className="relative w-full" style={{ aspectRatio: aspect, maxHeight: full ? "100vh" : undefined, maxWidth: full ? `calc(100vh * (${aspect.replace("/", "/")}))` : undefined }}>
        {children}
      </div>
      <div className="absolute right-3 top-3 z-20 flex gap-2">
        {canPause && (
          <button type="button" onClick={onPause} className={btn} aria-label={paused ? "Devam et" : "Duraklat"}>
            {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
          </button>
        )}
        <button type="button" onClick={() => update({ sound: !settings.sound })} className={btn} aria-label={settings.sound ? "Sesi kapat" : "Sesi aç"}>
          {settings.sound ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
        </button>
        <button type="button" onClick={toggleFull} className={btn} aria-label={full ? "Tam ekrandan çık" : "Tam ekran"}>
          {full ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}
        </button>
      </div>
    </div>
  );
}

/** Canvas üstündeki yarı saydam ekran (başla / duraklat / bitti). */
export function Screen({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "clear" }) {
  return (
    <div
      className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 overflow-y-auto p-5 text-center text-white ${
        tone === "dark" ? "bg-navy-950/80 backdrop-blur-sm" : ""
      }`}
    >
      {children}
    </div>
  );
}

export function BigButton({ children, onClick, tone = "accent" }: { children: React.ReactNode; onClick: () => void; tone?: "accent" | "ghost" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-7 py-3 text-lg font-bold transition hover:scale-105 active:scale-95 ${
        tone === "accent" ? "bg-accent text-white shadow-lg shadow-accent/30" : "bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20"
      }`}
    >
      {children}
    </button>
  );
}

/** Dokunmatik joystick: değeri ref üzerinden (-1..1) okunur. */
export function Joystick({ out, side, label }: { out: React.RefObject<{ x: number; y: number; active: boolean }>; side: "left" | "right"; label: string }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pid = useRef<number | null>(null);

  const move = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2);
    let dy = (e.clientY - cy) / (r.height / 2);
    const m = Math.hypot(dx, dy);
    if (m > 1) {
      dx /= m;
      dy /= m;
    }
    out.current = { x: dx, y: dy, active: true };
    setKnob({ x: dx, y: dy });
  };
  const end = () => {
    pid.current = null;
    out.current = { x: 0, y: 0, active: false };
    setKnob({ x: 0, y: 0 });
  };

  return (
    <div
      ref={base}
      aria-label={label}
      className={`absolute bottom-4 z-20 size-28 rounded-full bg-white/10 ring-2 ring-white/25 backdrop-blur-sm ${side === "left" ? "left-4" : "right-4"}`}
      style={{ touchAction: "none" }}
      onPointerDown={(e) => {
        pid.current = e.pointerId;
        (e.target as Element).setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => pid.current === e.pointerId && move(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-12 rounded-full bg-white/70 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${knob.x * 34}px), calc(-50% + ${knob.y * 34}px))` }}
      />
    </div>
  );
}

/** Dokunmatik yön tuşları. */
export function DPad({ onDir }: { onDir: (d: "up" | "down" | "left" | "right") => void }) {
  const b = "grid size-14 place-items-center rounded-2xl bg-white/15 text-2xl text-white ring-1 ring-white/25 active:bg-white/35";
  const press = (d: "up" | "down" | "left" | "right") => (e: React.PointerEvent) => {
    e.preventDefault();
    onDir(d);
  };
  return (
    <div className="grid grid-cols-3 gap-2" style={{ touchAction: "none" }} data-no-click-sound>
      <span />
      <button type="button" className={b} onPointerDown={press("up")} aria-label="Yukarı">
        ▲
      </button>
      <span />
      <button type="button" className={b} onPointerDown={press("left")} aria-label="Sola">
        ◀
      </button>
      <button type="button" className={b} onPointerDown={press("down")} aria-label="Aşağı">
        ▼
      </button>
      <button type="button" className={b} onPointerDown={press("right")} aria-label="Sağa">
        ▶
      </button>
    </div>
  );
}

/** Dokunmatik cihaz mı? */
export function useIsTouch() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cihaz özelliği yalnızca tarayıcıda okunabilir
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);
  return touch;
}
