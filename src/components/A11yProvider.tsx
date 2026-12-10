"use client";

import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";

export type SiteSettings = {
  fontScale: 1 | 1.15 | 1.3;
  theme: "light" | "dark";
  reduceMotion: boolean;
  sound: boolean;
};

const defaults: SiteSettings = {
  fontScale: 1,
  theme: "light",
  reduceMotion: false,
  sound: true,
};

export const STORAGE_KEY = "cy-settings";

/** Sayfa boyanmadan önce temayı uygular (beyaz parlama olmasın diye). */
export const themeBootScript = `try{var s=JSON.parse(localStorage.getItem("${STORAGE_KEY}")||"{}");var d=document.documentElement;if(s.theme==="dark")d.dataset.theme="dark";if(s.fontScale)d.style.setProperty("--font-scale",s.fontScale);if(s.reduceMotion)d.dataset.motion="reduce";if(s.sound===false)d.dataset.sound="off";}catch(e){}`;

type Ctx = {
  settings: SiteSettings;
  update: (patch: Partial<SiteSettings>) => void;
  reset: () => void;
};

const SettingsContext = createContext<Ctx | null>(null);

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside A11yProvider");
  return ctx;
}

function apply(s: SiteSettings) {
  const root = document.documentElement;
  root.style.setProperty("--font-scale", String(s.fontScale));
  root.dataset.theme = s.theme;
  root.dataset.motion = s.reduceMotion ? "reduce" : "default";
  root.dataset.sound = s.sound ? "on" : "off";
}

export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaults);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = { ...defaults, ...JSON.parse(raw) } as SiteSettings;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı deposundan tek seferlik okuma
        setSettings(parsed);
        apply(parsed);
      }
    } catch {
      /* depo erişilemezse varsayılanlar geçerli */
    }
  }, []);

  // Tüm düğme ve bağlantılarda hafif tık sesi
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("button, a, [role=switch], input[type=checkbox]");
      if (!el || el.closest("[data-no-click-sound]")) return;
      if (el.matches("input[type=checkbox], [role=switch]")) sfx.toggle();
      else sfx.click();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const update = useCallback((patch: Partial<SiteSettings>) => {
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
    <SettingsContext.Provider value={{ settings, update, reset }}>
      <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>{children}</MotionConfig>
    </SettingsContext.Provider>
  );
}
