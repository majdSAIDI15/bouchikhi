import { ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ZelligePattern } from "./Zellige";

/** Enveloppe de page : transition d'entrée/sortie (View Transitions natives). */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

export type Crumb = { href?: string; label: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="مسار التصفح" className="text-sm text-ink-3">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="hover:text-ink">
            الرئيسية
          </Link>
        </li>
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <ChevronLeft className="size-3.5 opacity-60" />
            {c.href ? (
              <Link href={c.href} className="hover:text-ink">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="line-clamp-1 text-ink-2">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** En-tête de page de catalogue : grand titre, motif zellige et sous-titre. */
export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs,
  children,
  id,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  crumbs: Crumb[];
  children?: ReactNode;
  id: string;
}) {
  return (
    <section className="relative isolate overflow-hidden pt-32 pb-14 md:pt-40 md:pb-20">
      <ZelligePattern id={id} className="absolute inset-0 -z-10 text-ink [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" size={70} opacity={0.08} />
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <Breadcrumbs items={crumbs} />
        <p className="mt-10 flex items-center gap-3 text-sm text-gold">
          <span className="h-px w-10 bg-gold/60" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl text-balance font-kufi text-5xl leading-[1.25] text-ink md:text-7xl">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-pretty font-read text-xl leading-10 text-ink-2">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionTitle({ eyebrow, title, href, linkLabel, className = "" }: { eyebrow: string; title: string; href?: string; linkLabel?: string; className?: string }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <div>
        <p className="flex items-center gap-3 text-sm text-gold">
          <span className="h-px w-8 bg-gold/60" />
          {eyebrow}
        </p>
        <h2 className="mt-3 font-kufi text-4xl leading-tight text-ink md:text-5xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="group inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-ink-2 ring-1 ring-line transition hover:bg-ink hover:text-paper">
          {linkLabel ?? "عرض الكل"}
          <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-1" />
        </Link>
      )}
    </div>
  );
}
