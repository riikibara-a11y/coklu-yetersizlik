"use client";

import { AnimatePresence, motion } from "motion/react";
import { Accessibility, X, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useA11y } from "./A11yProvider";

export function A11yButton({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/20 ${className}`}
      >
        <Accessibility className="size-5" aria-hidden />
        <span className="hidden sm:inline">Erişilebilirlik</span>
      </button>
      <AnimatePresence>{open && <A11yDialog onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

function Toggle({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-line p-4 hover:bg-blue-50">
      <span>
        <span className="block font-semibold text-ink">{label}</span>
        <span className="block text-sm text-muted">{desc}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-5 shrink-0 accent-blue-600"
      />
    </label>
  );
}

function A11yDialog({ onClose }: { onClose: () => void }) {
  const { settings, update, reset } = useA11y();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);

  const scales: { v: 1 | 1.15 | 1.3; label: string }[] = [
    { v: 1, label: "Normal" },
    { v: 1.15, label: "Büyük" },
    { v: 1.3, label: "Çok büyük" },
  ];

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex justify-end bg-navy-950/50 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-title"
        className="flex h-full w-full max-w-md flex-col gap-5 overflow-y-auto bg-white p-6 text-ink shadow-2xl"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="a11y-title" className="text-xl font-bold text-navy-900">
            Erişilebilirlik ayarları
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-blue-50" aria-label="Paneli kapat">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <p className="text-sm text-muted">
          Bu site çoklu yetersizliği anlatıyor; bu yüzden herkesin kullanabileceği şekilde tasarlandı. Ayarlarınız bu tarayıcıda saklanır.
        </p>

        <fieldset className="rounded-xl border border-line p-4">
          <legend className="px-1 font-semibold text-ink">Yazı boyutu</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {scales.map((s) => (
              <button
                key={s.v}
                type="button"
                aria-pressed={settings.fontScale === s.v}
                onClick={() => update({ fontScale: s.v })}
                className={`rounded-lg border px-2 py-2 text-sm font-semibold transition ${
                  settings.fontScale === s.v ? "border-blue-600 bg-blue-600 text-white" : "border-line hover:bg-blue-50"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>

        <Toggle
          label="Okunaklı yazı tipi"
          desc="Az gören okurlar için tasarlanmış Atkinson Hyperlegible yazı tipi."
          checked={settings.readableFont}
          onChange={(v) => update({ readableFont: v })}
        />
        <Toggle
          label="Yüksek kontrast"
          desc="Metin ve kenarlıkları daha koyu gösterir."
          checked={settings.highContrast}
          onChange={(v) => update({ highContrast: v })}
        />
        <Toggle
          label="Animasyonları azalt"
          desc="Geçişleri ve hareketli öğeleri durdurur."
          checked={settings.reduceMotion}
          onChange={(v) => update({ reduceMotion: v })}
        />

        <button
          type="button"
          onClick={reset}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl border border-line px-4 py-3 font-semibold text-navy-900 hover:bg-blue-50"
        >
          <RotateCcw className="size-4" aria-hidden /> Varsayılana dön
        </button>
      </motion.div>
    </motion.div>
  );
}
