"use client";

import { AnimatePresence, motion } from "motion/react";
import { Moon, RotateCcw, Settings, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSettings } from "./A11yProvider";

export function SettingsButton({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`group inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/[0.08] px-3 py-2 text-sm font-semibold text-white outline-none transition-colors hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-white/70 ${className}`}
      >
        <Settings className="size-5 transition-transform duration-500 group-hover:rotate-90" aria-hidden />
        <span className="hidden sm:inline">Ayarlar</span>
      </button>
      <AnimatePresence>{open && <SettingsDialog onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { settings, update, reset } = useSettings();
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

  const seg = (active: boolean) =>
    `inline-flex items-center justify-center gap-2 rounded-lg border px-2 py-2.5 text-sm font-semibold transition ${
      active ? "border-blue-600 bg-blue-600 text-white" : "border-line text-ink hover:bg-tint"
    }`;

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
        aria-labelledby="settings-title"
        className="flex h-full w-full max-w-sm flex-col gap-5 overflow-y-auto bg-surface p-6 text-ink shadow-md"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="text-xl font-semibold text-heading">
            Ayarlar
          </h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-tint" aria-label="Paneli kapat">
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <fieldset className="rounded-xl border border-line p-4">
          <legend className="px-1 font-semibold">Tema</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={settings.theme === "light"} onClick={() => update({ theme: "light" })} className={seg(settings.theme === "light")}>
              <Sun className="size-4" aria-hidden /> Açık
            </button>
            <button type="button" aria-pressed={settings.theme === "dark"} onClick={() => update({ theme: "dark" })} className={seg(settings.theme === "dark")}>
              <Moon className="size-4" aria-hidden /> Koyu
            </button>
          </div>
        </fieldset>

        <fieldset className="rounded-xl border border-line p-4">
          <legend className="px-1 font-semibold">Yazı boyutu</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {scales.map((s) => (
              <button key={s.v} type="button" aria-pressed={settings.fontScale === s.v} onClick={() => update({ fontScale: s.v })} className={seg(settings.fontScale === s.v)}>
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line p-4 hover:bg-tint">
          <span className="font-semibold">Animasyonları kapat</span>
          <input
            type="checkbox"
            role="switch"
            checked={settings.reduceMotion}
            onChange={(e) => update({ reduceMotion: e.target.checked })}
            className="size-5 shrink-0 accent-blue-600"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line p-4 hover:bg-tint">
          <span className="font-semibold">Ses efektlerini kapat</span>
          <input
            type="checkbox"
            role="switch"
            checked={!settings.sound}
            onChange={(e) => update({ sound: !e.target.checked })}
            className="size-5 shrink-0 accent-blue-600"
          />
        </label>

        <button
          type="button"
          onClick={reset}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl border border-line px-4 py-3 font-semibold text-heading hover:bg-tint"
        >
          <RotateCcw className="size-4" aria-hidden /> Varsayılana dön
        </button>
      </motion.div>
    </motion.div>
  );
}
