"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BookOpen, FileText, Play, RotateCcw, X } from "lucide-react";
import { clearProgress, readProgress, type ProgressEntry } from "@/lib/progress";
import { ar, arDuration } from "@/lib/arabic";

function describe(e: ProgressEntry) {
  if (e.type === "book")
    return {
      icon: BookOpen,
      href: `/kutub/${e.slug}/qiraa/#scan-${e.index + 1}`,
      meta: e.page ? `ص ${ar(e.page)}` : `الصفحة ${ar(e.index + 1)} من ${ar(e.total)}`,
      ratio: (e.index + 1) / e.total,
    };
  if (e.type === "video")
    return { icon: Play, href: `/muhadarat/${e.id}/?t=${Math.floor(e.t)}`, meta: `توقفتَ عند ${arDuration(e.t)}`, ratio: e.t / e.duration };
  return { icon: FileText, href: `/maqalat/${e.slug}/#p-${e.block}`, meta: `قرأتَ ${ar(Math.round(e.ratio * 100))}٪`, ratio: e.ratio };
}

/** « تابع من حيث توقفت » (cahier §5.2) — n'apparaît que s'il y a un historique local. */
export default function ResumeBlock() {
  const [items, setItems] = useState<ProgressEntry[]>([]);
  useEffect(() => setItems(readProgress().slice(0, 3)), []);
  if (!items.length) return null;
  return (
    <section className="mx-auto mt-16 max-w-[1320px] px-5 md:px-8" aria-labelledby="resume-title">
      <div className="rounded-[28px] bg-card p-6 shadow-paper ring-1 ring-line md:p-8">
        <h2 id="resume-title" className="flex items-center gap-3 card-title text-2xl text-ink">
          <RotateCcw className="size-5 text-gold" />
          تابع من حيث توقفت
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {items.map((e, i) => {
            const d = describe(e);
            const Icon = d.icon;
            return (
              <motion.li key={e.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="group relative">
                <Link href={d.href} className="flex items-center gap-4 rounded-2xl bg-paper-2/70 p-4 ring-1 ring-line transition hover:bg-paper-2 hover:ring-gold/50">
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-accent-ink">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-ink">{e.title}</span>
                    <span className="mt-0.5 block text-xs text-ink-3">{d.meta}</span>
                    <span className="mt-2 block h-1 overflow-hidden rounded-full bg-ink/10">
                      <span className="block h-full rounded-full bg-gold" style={{ width: `${Math.min(100, Math.max(3, d.ratio * 100))}%` }} />
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label="إزالة من السجل"
                  onClick={() => {
                    clearProgress(e.key);
                    setItems(readProgress().slice(0, 3));
                  }}
                  className="group/x absolute -top-5 -left-5 grid size-11 place-items-center transition focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-card text-ink-3 ring-1 ring-line group-hover/x:text-ink">
                    <X className="size-3.5" />
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
