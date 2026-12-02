"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowLeft, Clock, Search } from "lucide-react";
import { ar, arDate, normalizeArabic, plural } from "@/lib/arabic";

export type ArticleRow = {
  slug: string;
  title: string;
  source: "hira" | "mahajja";
  sourceName: string;
  date: string | null;
  dateReliable: boolean;
  issue: string | null;
  category: string | null;
  excerpt: string;
  minutes: number;
  series: { title: string; part: number } | null;
};

const decade = (a: ArticleRow) => (a.date ? `${a.date.slice(0, 3)}0` : null);

export default function ArticleList({ items }: { items: ArticleRow[] }) {
  const [q, setQ] = useState("");
  const [src, setSrc] = useState<"all" | "mahajja" | "hira">("all");
  const [cat, setCat] = useState<string | null>(null);
  const [sort, setSort] = useState<"new" | "old" | "long">("new");

  const cats = useMemo(() => {
    const m = new Map<string, number>();
    items.forEach((a) => a.category?.split(" / ").forEach((c) => m.set(c.trim(), (m.get(c.trim()) ?? 0) + 1)));
    return [...m.entries()].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]);
  }, [items]);

  const list = useMemo(() => {
    const nq = normalizeArabic(q.trim());
    const key = (a: ArticleRow) => (a.issue ? Number(a.issue) * 1e4 : 0) + (a.date ? Number(a.date.slice(0, 4)) : 0);
    return items
      .filter((a) => (src === "all" || a.source === src) && (!cat || a.category?.includes(cat)) && (!nq || normalizeArabic(`${a.title} ${a.excerpt}`).includes(nq)))
      .sort((a, b) => {
        if (sort === "long") return b.minutes - a.minutes;
        const da = a.date ?? "";
        const db = b.date ?? "";
        const c = sort === "new" ? db.localeCompare(da) || key(b) - key(a) : da.localeCompare(db) || key(a) - key(b);
        return c;
      });
  }, [items, q, src, cat, sort]);

  const groups = useMemo(() => {
    const g: { label: string; items: ArticleRow[] }[] = [];
    list.forEach((a) => {
      const label = sort === "long" ? "" : decade(a) ? ar(decade(a)!) : "";
      const last = g[g.length - 1];
      if (last && last.label === label) last.items.push(a);
      else g.push({ label, items: [a] });
    });
    return g;
  }, [list, sort]);

  return (
    <div className="mx-auto max-w-[1180px] px-5 md:px-8">
      <div className="sticky top-[72px] z-30 -mx-5 border-y border-line bg-paper/85 px-5 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث في العناوين والمقدمات…"
              className="h-11 w-full rounded-full bg-card ps-11 pe-4 text-ink ring-1 ring-line outline-none transition placeholder:text-ink-3 focus:ring-gold"
            />
          </label>
          <LayoutGroup>
            <div className="isolate flex rounded-full bg-card p-1 ring-1 ring-line">
              {(
                [
                  ["all", "الكل"],
                  ["mahajja", "المحجة"],
                  ["hira", "حراء"],
                ] as const
              ).map(([k, l]) => (
                <button key={k} type="button" onClick={() => setSrc(k)} className={`relative rounded-full px-4 py-1.5 text-sm transition ${src === k ? "text-accent-ink" : "text-ink-2"}`}>
                  {src === k && <motion.span layoutId="src-pill" className="absolute inset-0 -z-10 rounded-full bg-accent" />}
                  {l}
                </button>
              ))}
            </div>
          </LayoutGroup>
          <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="الترتيب" className="h-11 rounded-full bg-card px-4 text-ink ring-1 ring-line outline-none">
            <option value="new">الأحدث أولًا</option>
            <option value="old">الأقدم أولًا</option>
            <option value="long">الأطول</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setCat(null)} className={`rounded-full px-3.5 py-1 text-sm ring-1 transition ${!cat ? "bg-ink text-paper ring-ink" : "text-ink-2 ring-line hover:text-ink"}`}>
            كل الأبواب
          </button>
          {cats.map(([c, n]) => (
            <button key={c} type="button" onClick={() => setCat(cat === c ? null : c)} className={`rounded-full px-3.5 py-1 text-sm ring-1 transition ${cat === c ? "bg-ink text-paper ring-ink" : "text-ink-2 ring-line hover:text-ink"}`}>
              {c} <span className="text-xs opacity-60">{ar(n)}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-8 text-sm text-ink-3" aria-live="polite">
        {plural(list.length, "مقالة واحدة", "مقالتان", "مقالات", "مقالة")}
      </p>

      <div className="mt-4">
        {groups.map((g, gi) => (
          <section key={gi + g.label} className="relative">
            {g.label && (
              <h2 className="sticky top-[180px] z-10 float-start -ms-1 hidden w-24 pt-8 font-kufi text-4xl text-gold/50 lg:block">{g.label}</h2>
            )}
            <ul className="lg:ms-28">
              <AnimatePresence mode="popLayout">
                {g.items.map((a) => (
                  <motion.li
                    key={a.slug}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-line"
                  >
                    <Link href={`/maqalat/${a.slug}/`} className="group grid gap-2 py-7 md:grid-cols-[1fr_auto] md:gap-8">
                      <div>
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-3">
                          <span className={a.source === "mahajja" ? "text-gold" : "text-link"}>{a.sourceName}</span>
                          {a.issue && <span>العدد {ar(a.issue)}</span>}
                          {a.date && a.dateReliable && <span>{arDate(a.date)}</span>}
                          {a.series && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-gold">الحلقة {ar(a.series.part)}</span>}
                        </p>
                        <h3 className="mt-2 text-balance card-title text-2xl leading-snug text-ink transition-colors group-hover:text-accent">{a.title}</h3>
                        <p className="mt-2 line-clamp-2 font-read text-xl leading-9 text-ink-2">{a.excerpt}</p>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-ink-3 md:flex-col md:items-end md:justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="size-4" />
                          {ar(a.minutes)} د
                        </span>
                        <span className="grid size-10 place-items-center rounded-full ring-1 ring-line transition group-hover:bg-accent group-hover:text-accent-ink group-hover:ring-accent">
                          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </section>
        ))}
        {!list.length && <p className="py-20 text-center text-ink-3">لا توجد مقالات تطابق هذا البحث.</p>}
      </div>
    </div>
  );
}
