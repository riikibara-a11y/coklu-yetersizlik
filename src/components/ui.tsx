import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HeroArt } from "./HeroArt";
import { Reveal } from "./Reveal";

function hasContent(node: React.ReactNode): boolean {
  if (node === null || node === undefined || node === false) return false;
  if (typeof node === "string") return node.trim().length > 0;
  return true;
}

export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const showEyebrow = Boolean(eyebrow?.trim());
  const showTitle = Boolean(title?.trim());
  const showLead = hasContent(lead);

  return (
    <section className="surface-dark relative overflow-hidden">
      <div className="container-page relative z-10 pb-5 pt-12 sm:pt-20 md:pb-20">
        <Reveal>
          {showEyebrow && <p className="text-sm font-medium text-blue-300">{eyebrow}</p>}
          {showTitle && (
            <h1 className={`${showEyebrow ? "mt-3" : ""} max-w-3xl text-4xl font-semibold leading-[1.1] sm:text-5xl`}>
              {title}
            </h1>
          )}
          {showLead && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-blue-100/90">{lead}</div>}
          {children}
        </Reveal>
      </div>
      {/* Mobilde başlığın altında kısa bir şerit (başlık alanını fazla uzatmaz), geniş ekranda sağda arka planda */}
      <HeroArt />
    </section>
  );
}

export function SectionTitle({
  id,
  kicker,
  title,
  children,
}: {
  id?: string;
  kicker?: string;
  title: string;
  children?: React.ReactNode;
}) {
  const showKicker = Boolean(kicker?.trim());
  const showChildren = hasContent(children);

  return (
    <Reveal>
      <div id={id} className="scroll-mt-24">
        {showKicker && <p className="text-sm font-medium text-brand">{kicker}</p>}
        <h2 className={`${showKicker ? "mt-2" : ""} text-3xl font-semibold text-heading sm:text-4xl`}>{title}</h2>
        {showChildren && <div className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{children}</div>}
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
  title?: string;
  children?: React.ReactNode;
}) {
  const showTitle = Boolean(title?.trim());
  const showBody = hasContent(children);
  if (!showTitle && !showBody) return null;

  const styles = {
    info: "border-blue-500 bg-tint",
    warn: "border-accent bg-accent-soft",
    success: "border-success bg-success-soft",
  }[tone];
  return (
    <aside className={`rounded-xl border-l-4 p-5 ${styles}`}>
      {showTitle && <p className="font-semibold text-heading">{title}</p>}
      {showBody && <div className={`${showTitle ? "mt-1.5" : ""} leading-relaxed text-ink`}>{children}</div>}
    </aside>
  );
}

export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="Bu sayfada" className="card sticky top-24 hidden p-5 lg:block">
      <p className="text-sm font-medium text-muted">Bu sayfada</p>
      <ol className="mt-3 space-y-1.5 text-sm">
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className="flex gap-2 rounded-lg px-2 py-1 text-heading transition-colors hover:bg-tint">
              <span className="font-mono tabular-nums text-blue-500">{String(i + 1).padStart(2, "0")}</span>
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
      <Link href={href} className="group card mt-16 flex items-center justify-between gap-6 p-6">
        <span>
          <span className="block text-2xl font-semibold text-heading">{label}</span>
          {desc?.trim() && <span className="mt-1 block text-muted">{desc}</span>}
        </span>
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy-900 text-white transition-transform group-hover:translate-x-1">
          <ArrowRight className="size-5" strokeWidth={1.75} />
        </span>
      </Link>
    </Reveal>
  );
}
