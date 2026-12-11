"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState } from "react";

export type TabItem = { id: string; label: string; icon?: React.ReactNode; content: React.ReactNode };

/** Erişilebilir sekmeler: ok tuşlarıyla gezinme, ARIA rolleri. */
export function Tabs({ items, label }: { items: TabItem[]; label: string }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % items.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2 rounded-2xl bg-tint p-1.5">
        {items.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={active === i}
            aria-controls={`${base}-panel-${t.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            className={`relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              active === i ? "text-white" : "text-heading hover:bg-surface"
            }`}
          >
            {active === i && (
              <motion.span layoutId={`${base}-pill`} className="absolute inset-0 -z-0 rounded-xl bg-navy-900" transition={{ type: "spring", stiffness: 400, damping: 34 }} />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {t.icon}
              {t.label}
            </span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={items[active].id}
          role="tabpanel"
          id={`${base}-panel-${items[active].id}`}
          aria-labelledby={`${base}-tab-${items[active].id}`}
          tabIndex={0}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="mt-5 outline-none"
        >
          {items[active].content}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
