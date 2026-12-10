/**
 * Küçük, dosyasız ses efektleri (Web Audio ile üretilir).
 * Ayarlardan "Ses efektleri" kapatılınca hiçbiri çalmaz.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function enabled() {
  return typeof document !== "undefined" && document.documentElement.dataset.sound !== "off";
}

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; slideTo?: number; delay?: number } = {}) {
  if (!enabled()) return;
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + (opts.delay ?? 0);
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = opts.type ?? "sine";
  o.frequency.setValueAtTime(freq, t);
  if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.2, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, opts: { from?: number; to?: number; vol?: number; delay?: number; q?: number } = {}) {
  if (!enabled()) return;
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + (opts.delay ?? 0);
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = opts.q ?? 1.2;
  f.frequency.setValueAtTime(opts.from ?? 400, t);
  f.frequency.exponentialRampToValueAtTime(opts.to ?? 2400, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.25, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export const sfx = {
  /** Düğme / bağlantı tıklaması */
  click: () => tone(880, 0.05, { type: "triangle", vol: 0.08, slideTo: 660 }),
  /** Ayar aç/kapa */
  toggle: () => tone(620, 0.07, { type: "sine", vol: 0.1, slideTo: 940 }),
  /** Sayfa geçişi: boya sıçraması + dalga */
  splash: () => {
    noise(0.18, { from: 300, to: 1200, vol: 0.18, q: 0.8 });
    tone(220, 0.16, { type: "sine", vol: 0.12, slideTo: 90 });
  },
  wave: () => noise(0.55, { from: 2600, to: 380, vol: 0.12, q: 0.6 }),
  /* ---- Oyun sesleri ---- */
  coin: () => {
    tone(988, 0.07, { type: "square", vol: 0.06 });
    tone(1319, 0.12, { type: "square", vol: 0.06, delay: 0.07 });
  },
  correct: () => {
    tone(660, 0.1, { type: "triangle", vol: 0.12 });
    tone(880, 0.1, { type: "triangle", vol: 0.12, delay: 0.09 });
    tone(1175, 0.18, { type: "triangle", vol: 0.12, delay: 0.18 });
  },
  wrong: () => {
    tone(300, 0.14, { type: "sawtooth", vol: 0.07, slideTo: 200 });
    tone(220, 0.22, { type: "sawtooth", vol: 0.07, slideTo: 140, delay: 0.12 });
  },
  hit: () => noise(0.12, { from: 1800, to: 300, vol: 0.2, q: 2 }),
  bounce: () => tone(520, 0.05, { type: "square", vol: 0.05 }),
  shoot: () => tone(1400, 0.06, { type: "square", vol: 0.035, slideTo: 500 }),
  boom: () => {
    noise(0.35, { from: 900, to: 60, vol: 0.3, q: 0.7 });
    tone(110, 0.3, { type: "sine", vol: 0.18, slideTo: 40 });
  },
  power: () => {
    tone(523, 0.08, { type: "triangle", vol: 0.1 });
    tone(784, 0.08, { type: "triangle", vol: 0.1, delay: 0.07 });
    tone(1047, 0.14, { type: "triangle", vol: 0.1, delay: 0.14 });
  },
  jump: () => tone(380, 0.14, { type: "square", vol: 0.05, slideTo: 760 }),
  slide: () => noise(0.16, { from: 1200, to: 400, vol: 0.1 }),
  crash: () => {
    noise(0.5, { from: 1500, to: 80, vol: 0.32, q: 0.5 });
    tone(160, 0.45, { type: "sawtooth", vol: 0.1, slideTo: 50 });
  },
  levelUp: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, { type: "triangle", vol: 0.11, delay: i * 0.09 }));
  },
};
