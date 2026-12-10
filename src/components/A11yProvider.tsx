"use client";

import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type A11ySettings = {
  fontScale: 1 | 1.15 | 1.3;
  readableFont: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
};

const defaults: A11ySettings = {
  fontScale: 1,
  readableFont: false,
  highContrast: false,
  reduceMotion: false,
};

const STORAGE_KEY = "cy-a11y";

type Ctx = {
  settings: A11ySettings;
  update: (patch: Partial<A11ySettings>) => void;
  reset: () => void;
};

const A11yContext = createContext<Ctx | null>(null);

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y must be used inside A11yProvider");
  return ctx;
}

function apply(s: A11ySettings) {
  const root = document.documentElement;
  root.style.setProperty("--font-scale", String(s.fontScale));
  root.dataset.font = s.readableFont ? "readable" : "default";
  root.dataset.contrast = s.highContrast ? "high" : "default";
  root.dataset.motion = s.reduceMotion ? "reduce" : "default";
}

export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(defaults);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = { ...defaults, ...JSON.parse(raw) } as A11ySettings;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposundan tek seferlik okuma
        setSettings(parsed);
        apply(parsed);
      }
    } catch {
      /* depo erişilemezse varsayılanlar geçerli */
    }
  }, []);

  const update = useCallback((patch: Partial<A11ySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      apply(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    apply(defaults);
    setSettings(defaults);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  return (
    <A11yContext.Provider value={{ settings, update, reset }}>
      <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>{children}</MotionConfig>
    </A11yContext.Provider>
  );
}
