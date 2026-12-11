"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Boya katmanları: arkadan öne
const COLORS = ["#f6b89c", "#c3b4ef", "#6d84e3", "#232a4d"];
// Leke katmanları 70 ms arayla 550 ms büyür: son katman ~760 ms'de ekranı tam kaplar.
// Geçiş, son katmanın animasyonu bitince yapılır; bu süre yalnızca animasyon olayı gelmezse (arka plan sekmesi) devreye girer.
const COVER_FALLBACK_MS = 950;
// Yeni sayfa bu sürede gelmezse perde kaldırılır (yavaş bağlantı)
const STUCK_MS = 8000;

type Phase = { kind: "idle" } | { kind: "cover"; x: number; y: number; seed: number; to: string } | { kind: "reveal"; seed: number };

/** Düzensiz kenarlı, damlalı bir boya lekesi yolu üretir (merkez 0,0, yarıçap ~100). */
function splatPath(seed: number, spikes = 18) {
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const pts: [number, number][] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const drip = i % 2 === 0 && rnd() > 0.55;
    const r = i % 2 === 0 ? (drip ? 120 + rnd() * 45 : 95 + rnd() * 20) : 78 + rnd() * 14;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  // Noktalar arasında yumuşak eğriler
  let d = "";
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const mid1 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    const mid2 = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    if (i === 0) d += `M${mid1[0].toFixed(1)},${mid1[1].toFixed(1)}`;
    d += `Q${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${mid2[0].toFixed(1)},${mid2[1].toFixed(1)}`;
  }
  return d + "Z";
}

function droplets(seed: number, n = 16) {
  let s = seed + 7;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.4;
    const dist = 140 + rnd() * 320;
    return { dx: Math.cos(a) * dist, dy: Math.sin(a) * dist, r: 6 + rnd() * 16, c: COLORS[Math.floor(rnd() * 3)] };
  });
}

/** Dalgalı alt kenar (genişlik 1440, yükseklik 120). */
const WAVE = "M0,0 L1440,0 L1440,60 C1320,110 1200,10 1080,55 C960,100 840,20 720,60 C600,100 480,15 360,58 C240,100 120,20 0,62 Z";

function reducedMotion() {
  return (
    document.documentElement.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const lastPath = useRef(pathname);
  const finish = useCallback(() => setPhase({ kind: "idle" }), []);

  // Perde tamamen kapandığında yeni sayfaya geç (bir kez)
  const pushed = useRef<string | null>(null);
  const covered = useCallback(
    (to: string) => {
      if (pushed.current === to) return;
      pushed.current = to;
      router.push(to);
    },
    [router],
  );

  // Site içi bağlantı tıklamalarını yakala
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const norm = (p: string) => p.replace(/\/+$/, "") || "/";
      if (norm(url.pathname) === norm(location.pathname)) return; // aynı sayfa / çapa
      if (reducedMotion() || phaseRef.current.kind !== "idle") return;

      e.preventDefault();
      e.stopPropagation();
      let path = url.pathname;
      if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length) || "/";
      const to = path + url.search + url.hash;
      // Sayfayı leke büyürken indir: perde kalkınca hazır olsun
      router.prefetch(path);
      sfx.splash();
      pushed.current = null;
      setPhase({ kind: "cover", x: e.clientX, y: e.clientY, seed: Math.floor(Math.random() * 10000), to });
      window.setTimeout(() => covered(to), COVER_FALLBACK_MS);
      // Güvenlik: gezinme takılırsa perdeyi kaldır
      window.setTimeout(() => {
        if (phaseRef.current.kind === "cover") setPhase({ kind: "reveal", seed: 1 });
      }, STUCK_MS);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router, covered]);

  // Yeni sayfa geldiğinde dalgayla aç
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (phaseRef.current.kind === "cover") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      sfx.wave();
      setPhase({ kind: "reveal", seed: Math.floor(Math.random() * 10000) });
    }
  }, [pathname]);

  return (
    <AnimatePresence>
      {phase.kind === "cover" && <Cover key="cover" x={phase.x} y={phase.y} seed={phase.seed} onCovered={() => covered(phase.to)} />}
      {phase.kind === "reveal" && <Reveal key="reveal" onDone={finish} />}
    </AnimatePresence>
  );
}

function Cover({ x, y, seed, onCovered }: { x: number; y: number; seed: number; onCovered: () => void }) {
  const w = typeof window !== "undefined" ? window.innerWidth : 1440;
  const h = typeof window !== "undefined" ? window.innerHeight : 900;
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const scale = (far / 78) * 1.15; // lekenin en içteki yarıçapı ~78
  const drops = droplets(seed);

  return (
    <div aria-hidden className="pointer-events-auto fixed inset-0 z-[90]">
      <svg className="absolute inset-0 size-full" width={w} height={h}>
        <g transform={`translate(${x} ${y})`}>
          {drops.map((d, i) => (
            <circle
              key={`d${i}`}
              className="splat-drop"
              r={d.r}
              fill={d.c}
              style={{ "--dx": `${d.dx}px`, "--dy": `${d.dy}px` } as React.CSSProperties}
            />
          ))}
          {COLORS.map((c, i) => (
            <path
              key={c}
              className="splat-blob"
              d={splatPath(seed + i * 131)}
              fill={c}
              onAnimationEnd={i === COLORS.length - 1 ? onCovered : undefined}
              style={
                {
                  "--s": scale,
                  "--r0": `${i * 25}deg`,
                  "--r1": `${i * 25 + 40}deg`,
                  animationDelay: `${i * 70}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

function Reveal({ onDone }: { onDone: () => void }) {
  // Öndeki koyu katman önce kalkar; arkadakiler dalga dalga onu izler.
  const layers = [...COLORS].reverse();
  // Zamanlayıcıyla bitir: sekme arka plandayken animasyon olayları gelmeyebilir.
  useEffect(() => {
    const t = window.setTimeout(onDone, 1250);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      {layers.map((c, i) => (
        <motion.div
          key={c}
          className="absolute inset-x-0 top-0"
          style={{ height: "calc(100% + 120px)", zIndex: layers.length - i }}
          initial={{ y: 0 }}
          animate={{ y: "-110%" }}
          transition={{ duration: 0.75, delay: 0.05 + i * 0.09, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="h-[calc(100%-120px)]" style={{ background: c }} />
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-[120px] w-full">
            <path d={WAVE} fill={c} />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
