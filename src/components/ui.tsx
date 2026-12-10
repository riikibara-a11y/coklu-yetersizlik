import Link from "next/link";
import { sourceById } from "@/data/sources";
import { Reveal } from "./Reveal";

/** Metin içi APA atfı: (MEB, 2024; Kizir ve Çifci Tekinarslan, 2018) */
export function Cite({ ids, page }: { ids: string[]; page?: string }) {
  return (
    <span className="whitespace-normal text-muted">
      (
      {ids.map((id, i) => {
        const s = sourceById[id];
        if (!s) return null;
        return (
          <span key={id}>
            {i > 0 && "; "}
            <Link
              href={`/kaynakca#${id}`}
              className="underline decoration-blue-300 decoration-2 underline-offset-2 hover:text-blue-600 hover:decoration-blue-600"
            >
              {s.short}
              {page && i === ids.length - 1 ? `, ${page}` : ""}
            </Link>
          </span>
        );
      })}
      )
    </span>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="surface-dark relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="container-page relative py-16 sm:py-20">
        <Reveal>
          <p className="chip bg-white/10 text-blue-300 ring-1 ring-white/15">{eyebrow}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
          <div className="mt-5 max-w-2xl text-lg leading-relaxed text-blue-100/90">{lead}</div>
          {children}
        </Reveal>
      </div>
    </section>
  );
}

export function SectionTitle({ id, kicker, title, children }: { id?: string; kicker?: string; title: string; children?: React.ReactNode }) {
  return (
    <Reveal>
      <div id={id} className="scroll-mt-24">
        {kicker && <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-600">{kicker}</p>}
        <h2 className="mt-2 text-3xl font-extrabold text-navy-900 sm:text-4xl">{title}</h2>
        {children && <div className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{children}</div>}
      </div>
    </Reveal>
  );
}

export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "warn" | "success";
  title: string;
  children: React.ReactNode;
}) {
  const styles = {
    info: "border-blue-500 bg-blue-50",
    warn: "border-accent bg-accent-soft",
    success: "border-success bg-success-soft",
  }[tone];
  return (
    <aside className={`rounded-2xl border-l-4 p-5 ${styles}`}>
      <p className="font-bold text-navy-900">{title}</p>
      <div className="mt-1.5 leading-relaxed text-ink">{children}</div>
    </aside>
  );
}

export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="Bu sayfada" className="card sticky top-24 hidden p-5 lg:block">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Bu sayfada</p>
      <ol className="mt-3 space-y-1.5 text-sm">
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className="flex gap-2 rounded-lg px-2 py-1 text-navy-800 hover:bg-blue-50">
              <span className="font-mono text-blue-500">{String(i + 1).padStart(2, "0")}</span>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function NextPage({ href, label, desc }: { href: string; label: string; desc: string }) {
  return (
    <Reveal>
      <Link
        href={href}
        className="group card mt-16 flex items-center justify-between gap-6 p-6 transition hover:-translate-y-0.5 hover:border-blue-400"
      >
        <span>
          <span className="text-sm font-semibold text-blue-600">Sıradaki bölüm</span>
          <span className="mt-1 block text-2xl font-extrabold text-navy-900">{label}</span>
          <span className="mt-1 block text-muted">{desc}</span>
        </span>
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-navy-900 text-xl text-white transition group-hover:translate-x-1">
          →
        </span>
      </Link>
    </Reveal>
  );
}
