"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, FileText, Film, Layers, Link2, ListTree, Loader2, Search } from "lucide-react";
import type MiniSearch from "minisearch";
import { loadIndex, runSearch, snippet, typeLabel, type DocType, type Hit, type SearchDoc } from "@/lib/search";
import { ar, plural } from "@/lib/arabic";

const ICON: Record<DocType, typeof BookOpen> = { book: BookOpen, chapter: ListTree, video: Film, series: Layers, article: FileText, page: Link2, para: FileText, back: BookOpen };
const ORDER: DocType[] = ["para", "back", "article", "chapter", "book", "video", "series", "page"];

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [light, setLight] = useState<MiniSearch<SearchDoc> | null>(null);
  const [full, setFull] = useState<MiniSearch<SearchDoc> | null>(null);
  const [type, setType] = useState<DocType | "all">("all");
  const [limit, setLimit] = useState(30);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = new URLSearchParams(location.search).get("q") ?? "";
    setQ(p);
    setDebounced(p);
    loadIndex("light").then(setLight);
    loadIndex("full").then(setFull);
    input.current?.focus();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(q);
      setLimit(30);
      history.replaceState(null, "", q ? `?q=${encodeURIComponent(q)}` : location.pathname);
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  const hits = useMemo(() => {
    if (debounced.trim().length < 2) return [] as Hit[];
    const a = light ? runSearch(light, debounced, 120) : [];
    const b = full ? runSearch(full, debounced, 400) : [];
    return [...a, ...b].sort((x, y) => y.exact - x.exact || ORDER.indexOf(x.type) - ORDER.indexOf(y.type) || y.score - x.score);
  }, [light, full, debounced]);

  const counts = useMemo(() => {
    const c = new Map<DocType, number>();
    hits.forEach((h) => c.set(h.type, (c.get(h.type) ?? 0) + 1));
    return c;
  }, [hits]);
  const shown = (type === "all" ? [...hits].sort((x, y) => y.exact - x.exact || y.score - x.score) : hits.filter((h) => h.type === type)).slice(0, limit);
  const total = type === "all" ? hits.length : (counts.get(type) ?? 0);

  return (
    <div className="mx-auto max-w-[1000px] px-5 md:px-8">
      <div className="relative">
        <Search className="pointer-events-none absolute start-6 top-1/2 size-6 -translate-y-1/2 text-gold" />
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث في الكتب والمحاضرات والنصوص الكاملة للمقالات…"
          className="h-20 w-full rounded-[28px] bg-card ps-16 pe-6 font-read text-2xl text-ink shadow-paper ring-1 ring-line outline-none transition placeholder:text-ink-3 focus:ring-2 focus:ring-gold"
          aria-label="البحث"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-3">
        <span className="inline-flex items-center gap-2">
          {full ? <span className="size-2 rounded-full bg-[#3c9a6a]" /> : <Loader2 className="size-4 animate-spin" />}
          {full ? "فهرس النصوص الكاملة جاهز" : "جارٍ تحميل فهرس النصوص الكاملة…"}
        </span>
        <span>التشكيل والهمزات لا تؤثر · ضع العبارة بين «علامتي تنصيص» للبحث الحرفي</span>
      </div>

      {debounced.trim().length >= 2 && (
        <>
          <div className="mt-10 flex flex-wrap gap-2">
            <button type="button" onClick={() => setType("all")} className={`rounded-full px-4 py-1.5 text-sm ring-1 transition ${type === "all" ? "bg-accent text-accent-ink ring-accent" : "text-ink-2 ring-line hover:text-ink"}`}>
              الكل <span className="opacity-70">{ar(hits.length)}</span>
            </button>
            {ORDER.filter((t) => counts.get(t)).map((t) => (
              <button key={t} type="button" onClick={() => setType(t)} className={`rounded-full px-4 py-1.5 text-sm ring-1 transition ${type === t ? "bg-accent text-accent-ink ring-accent" : "text-ink-2 ring-line hover:text-ink"}`}>
                {typeLabel(t)} <span className="opacity-70">{ar(counts.get(t)!)}</span>
              </button>
            ))}
          </div>

          <p className="mt-6 text-sm text-ink-3" aria-live="polite">
            {plural(total, "نتيجة واحدة", "نتيجتان", "نتائج", "نتيجة")} لـ«{debounced}»
          </p>
          <ol className="mt-4 space-y-3">
            <AnimatePresence initial={false}>
              {shown.map((h, i) => {
                const Icon = ICON[h.type];
                return (
                  <motion.li key={h.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.02 }}>
                    <Link href={h.url} className="group flex gap-4 rounded-2xl bg-card p-5 ring-1 ring-line transition hover:ring-gold/50">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-paper-2 text-gold ring-1 ring-line transition group-hover:bg-accent group-hover:text-accent-ink">
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-3">
                          <span className="card-title text-xl text-ink" dangerouslySetInnerHTML={{ __html: snippet(h.title, h.terms, 300) }} />
                          <span className="text-xs text-ink-3">
                            {typeLabel(h.type)} · {h.sub}
                          </span>
                        </span>
                        {h.text && (h.type === "para" || h.type === "back" || h.type === "article" || h.type === "book") && (
                          <span className="mt-2 block font-read text-xl leading-8 text-ink-2" dangerouslySetInnerHTML={{ __html: snippet(h.text, h.terms, 130) }} />
                        )}
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
          {total > limit && (
            <div className="mt-8 text-center">
              <button type="button" onClick={() => setLimit((l) => l + 30)} className="rounded-full px-6 py-3 text-ink-2 ring-1 ring-line hover:bg-ink/5">
                عرض المزيد ({ar(total - limit)})
              </button>
            </div>
          )}
          {!total && (light || full) && <p className="py-16 text-center text-ink-3">لا نتائج. جرّب كلمة أقصر أو جذرًا مختلفًا.</p>}
        </>
      )}
    </div>
  );
}
