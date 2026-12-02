"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ArrowLeft, BookOpen, ChevronDown, FileText, Film } from "lucide-react";
import { GlowCard } from "@/components/ui/motion";
import { ar, plural } from "@/lib/arabic";

export type PathCardItem = { kind: "video" | "article" | "book"; href: string; title: string; sub: string };

const KIND_ICON = { video: Film, article: FileText, book: BookOpen } as const;
const PREVIEW = 3;

/** Parcours de lecture : les 3 premières étapes, puis « عرض المسار كاملًا » déplie le reste sur place. */
export default function PathCard({ index, title, intro, items }: { index: number; title: string; intro: string; items: PathCardItem[] }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const shown = open ? items : items.slice(0, PREVIEW);
  const rest = items.length - PREVIEW;

  return (
    <GlowCard className="h-full rounded-[28px]">
      <article className="group/path flex h-full flex-col rounded-[28px] bg-card p-6 shadow-paper ring-1 ring-line md:p-8 xl:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-kufi text-3xl text-ink">{title}</h3>
            <p className="mt-2 text-ink-2">{intro}</p>
          </div>
          <span aria-hidden className="font-kufi text-5xl text-gold-deco/40 num xl:text-4xl">
            {ar(String(index + 1).padStart(2, "0"))}
          </span>
        </div>
        <ol id={listId} className="relative mt-6 mb-4 space-y-1">
          <span aria-hidden className="absolute bottom-5 top-5 start-[19px] w-px bg-line-2" />
          {shown.map((it, i) => {
            const Icon = KIND_ICON[it.kind];
            return (
              <li key={i}>
                <Link href={it.href} className="group relative flex items-center gap-4 rounded-lg py-2 pe-2 transition hover:bg-paper-2/70">
                  <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-paper-2 text-ink-2 ring-1 ring-line transition group-hover:bg-accent group-hover:text-accent-ink">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-ink">{it.title}</span>
                    <span className="line-clamp-1 text-xs text-ink-3">{it.sub}</span>
                  </span>
                  <ArrowLeft className="ms-auto size-4 shrink-0 text-gold opacity-0 transition group-hover:-translate-x-1 group-hover:opacity-100" />
                </Link>
              </li>
            );
          })}
        </ol>
        {rest > 0 && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={listId}
            className="mt-auto inline-flex min-h-11 items-center gap-2 self-start rounded-full px-4 text-sm text-link ring-1 ring-line transition hover:bg-paper-2"
          >
            {open ? "عرض أقل" : `عرض المسار كاملًا (${plural(items.length, "خطوة واحدة", "خطوتان", "خطوات", "خطوة")})`}
            <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        )}
      </article>
    </GlowCard>
  );
}
