"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { HeroContent } from "@/data/site-content";

export function PanelCard({
  title,
  desc,
  action,
  children,
}: {
  title: string;
  desc?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h3 className="text-lg font-semibold text-heading">{title}</h3>
          {desc && <p className="mt-0.5 text-sm text-muted">{desc}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-heading">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-500/15"
      />
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-heading">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-muted">{hint}</span>}
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink outline-none transition focus:border-blue-500 focus:ring-3 focus:ring-blue-500/15"
      />
    </label>
  );
}

export function HeroEditor({
  title = "Sayfa Üst Başlığı (Hero)",
  hero,
  onChange,
}: {
  title?: string;
  hero: HeroContent;
  onChange: (next: HeroContent) => void;
}) {
  return (
    <PanelCard title={title} desc="Sayfanın en üstündeki lacivert başlık alanı.">
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <Field label="Üst Etiket" value={hero.eyebrow} onChange={(eyebrow) => onChange({ ...hero, eyebrow })} />
        <Field label="Ana Başlık (H1)" value={hero.title} onChange={(t) => onChange({ ...hero, title: t })} />
      </div>
      <TextArea label="Giriş Açıklaması" value={hero.lead} rows={2} onChange={(lead) => onChange({ ...hero, lead })} />
    </PanelCard>
  );
}

export function StringListEditor({
  label,
  items,
  onChange,
  addLabel = "Yeni madde ekle",
  multiline = false,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  addLabel?: string;
  multiline?: boolean;
}) {
  const updateAt = (idx: number, val: string) => {
    const next = [...items];
    next[idx] = val;
    onChange(next);
  };
  const removeAt = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-heading">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1.5 rounded-lg bg-tint px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-blue-100"
        >
          <Plus className="size-3.5" aria-hidden /> {addLabel}
        </button>
      </div>
      <div className="mt-2.5 space-y-2">
        {items.map((val, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="mt-2.5 w-6 shrink-0 text-right font-mono text-xs text-muted">{i + 1}.</span>
            {multiline ? (
              <textarea
                rows={3}
                value={val}
                aria-label={`${label} ${i + 1}`}
                onChange={(e) => updateAt(i, e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-sm leading-relaxed text-ink outline-none focus:border-blue-500"
              />
            ) : (
              <input
                type="text"
                value={val}
                aria-label={`${label} ${i + 1}`}
                onChange={(e) => updateAt(i, e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-blue-500"
              />
            )}
            <div className="flex shrink-0 items-center gap-1 pt-1">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                title="Yukarı taşı"
                className="rounded-lg p-1.5 text-muted hover:bg-tint hover:text-heading disabled:opacity-30"
              >
                <ArrowUp className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                title="Aşağı taşı"
                className="rounded-lg p-1.5 text-muted hover:bg-tint hover:text-heading disabled:opacity-30"
              >
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => removeAt(i)}
                title="Sil"
                className="rounded-lg p-1.5 text-accent hover:bg-accent-soft"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
    >
      <Plus className="size-4" aria-hidden /> {label}
    </button>
  );
}

export function RemoveButton({ onClick, label = "Sil" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-accent transition hover:bg-accent-soft"
    >
      <Trash2 className="size-3.5" aria-hidden /> {label}
    </button>
  );
}
