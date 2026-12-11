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

/* ------------------------------------------------------------------ */
/* Okul ortam sesleri (Onun Yerinde): uğultu, zil, anons               */
/* ------------------------------------------------------------------ */

/** Sürekli kalabalık uğultusu. level 0–1 arası; stop() ile kapanır. */
export function schoolAmbience() {
  const a = enabled() ? audio() : null;
  if (!a || !master) return { level: (n: number) => void n, stop: () => {} };
  const out = a.createGain();
  out.gain.value = 0;
  out.connect(master);
  // Kahverengi gürültü: insan sesine yakın, kalın bir uğultu
  const len = a.sampleRate * 3;
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.2;
  }
  const src = a.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  // Konuşma bandı (300–1500 Hz) ve hece ritmi için yavaş genlik dalgası
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 650;
  bp.Q.value = 0.7;
  const mod = a.createGain();
  mod.gain.value = 0.7;
  const lfo = a.createOscillator();
  lfo.frequency.value = 3.1;
  const lfoAmt = a.createGain();
  lfoAmt.gain.value = 0.3;
  lfo.connect(lfoAmt).connect(mod.gain);
  src.connect(bp).connect(mod).connect(out);
  src.start();
  lfo.start();
  // Arada bir uzaktan gelen kahkaha ve seslenmeler
  let alive = true;
  let lvl = 0;
  const blip = () => {
    if (!alive) return;
    if (lvl > 0.15) {
      const f = 240 + Math.random() * 260;
      tone(f, 0.12 + Math.random() * 0.1, { type: "triangle", vol: 0.012 + lvl * 0.03, slideTo: f * (0.8 + Math.random() * 0.5) });
      if (Math.random() < 0.4) tone(f * 1.2, 0.1, { type: "triangle", vol: 0.01 + lvl * 0.02, delay: 0.13, slideTo: f });
    }
    setTimeout(blip, 500 + Math.random() * 1400);
  };
  blip();
  return {
    level(n: number) {
      lvl = Math.max(0, Math.min(1, n));
      out.gain.setTargetAtTime(enabled() ? 0.05 + lvl * 0.5 : 0, a.currentTime, 0.4);
    },
    stop() {
      alive = false;
      out.gain.setTargetAtTime(0, a.currentTime, 0.2);
      setTimeout(() => {
        src.stop();
        lfo.stop();
        out.disconnect();
      }, 600);
    },
  };
}

/** Elektrikli okul zili: iki saniyelik metalik çınlama */
export function schoolBell(dur = 2.2) {
  if (!enabled()) return;
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
  g.gain.setValueAtTime(0.16, t + dur);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
  // Çekiç titreşimi: 25 Hz'lik açılıp kapanma
  const trem = a.createGain();
  trem.gain.value = 0.5;
  const lfo = a.createOscillator();
  lfo.type = "square";
  lfo.frequency.value = 25;
  const amt = a.createGain();
  amt.gain.value = 0.5;
  lfo.connect(amt).connect(trem.gain);
  for (const [f, v] of [
    [1320, 1],
    [2640, 0.45],
    [3960, 0.2],
    [1870, 0.3],
  ]) {
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    const og = a.createGain();
    og.gain.value = v;
    o.connect(og).connect(trem);
    o.start(t);
    o.stop(t + dur + 0.4);
  }
  trem.connect(g).connect(master);
  lfo.start(t);
  lfo.stop(t + dur + 0.4);
}

/** Anons: üç tonlu gong ve ardından sesli okunan metin (tarayıcı destekliyorsa) */
export function announce(text: string) {
  if (!enabled()) return;
  [784, 988, 659].forEach((f, i) => tone(f, 0.7, { type: "sine", vol: 0.13, delay: i * 0.42 }));
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  setTimeout(() => {
    if (!enabled()) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "tr-TR";
    u.rate = 0.95;
    u.pitch = 0.95;
    u.volume = 0.9;
    const tr = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("tr"));
    if (tr) u.voice = tr;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }, 1500);
}

export function stopAnnouncement() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}