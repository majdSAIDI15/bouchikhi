"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Grid2x2, List, Search, X } from "lucide-react";
import VideoCard, { type VideoCardData } from "./VideoCard";
import { ar, arDuration, arDurationWords, arYear, normalizeArabic, plural } from "@/lib/arabic";
import { videoThumb } from "@/lib/thumbs";

type V = VideoCardData & { series: string | null; theme: string };
type S = { slug: string; title: string; subtitle: string; theme: string; intro: string | null; ids: string[] };
type T = { slug: string; title: string; short: string };

const SORTS = [
  { k: "new", label: "الأحدث" },
  { k: "old", label: "الأقدم" },
  { k: "views", label: "الأكثر مشاهدة" },
  { k: "long", label: "الأطول" },
  { k: "short", label: "الأقصر" },
] as const;
const DUR = [
  { k: "all", label: "كل المدد" },
  { k: "s", label: "أقل من ٢٠ دقيقة" },
  { k: "m", label: "٢٠ – ٦٠ دقيقة" },
  { k: "l", label: "أكثر من ساعة" },
] as const;

export default function VideoCatalog({ videos, series, themes }: { videos: V[]; series: S[]; themes: T[] }) {
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState<string | null>(null);
  const [ser, setSer] = useState<string | null>(null);
  const [sort, setSort] = useState<(typeof SORTS)[number]["k"]>("new");
  const [dur, setDur] = useState<(typeof DUR)[number]["k"]>("all");
  const [view, setView] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    if (p.get("series")) setSer(p.get("series"));
    if (p.get("theme")) setTheme(p.get("theme"));
    try {
      if (localStorage.getItem("catalog:view") === "list") setView("list");
    } catch {}
  }, []);

  useEffect(() => {
    const p = new URLSearchParams();
    if (ser) p.set("series", ser);
    else if (theme) p.set("theme", theme);
    history.replaceState(null, "", `${location.pathname}${p.size ? `?${p}` : ""}`);
  }, [ser, theme]);

  const activeSeries = series.find((s) => s.slug === ser) ?? null;

  const list = useMemo(() => {
    const nq = normalizeArabic(q.trim());
    let l = videos.filter((v) => {
      if (activeSeries) return v.series === activeSeries.slug;
      if (theme && v.theme !== theme) return false;
      if (dur === "s" && v.duration >= 1200) return false;
      if (dur === "m" && (v.duration < 1200 || v.duration > 3600)) return false;
      if (dur === "l" && v.duration <= 3600) return false;
      if (nq && !normalizeArabic(`${v.title} ${v.seriesTitle ?? ""}`).includes(nq)) return false;
      return true;
    });
    if (activeSeries) {
      const order = new Map(activeSeries.ids.map((id, i) => [id, i]));
      return l.sort((a, b) => order.get(a.id)! - order.get(b.id)!);
    }
    l = [...l].sort((a, b) => {
      if (sort === "new") return b.date.localeCompare(a.date);
      if (sort === "old") return a.date.localeCompare(b.date);
      if (sort === "views") return b.views - a.views;
      if (sort === "long") return b.duration - a.duration;
      return a.duration - b.duration;
    });
    return l;
  }, [videos, q, theme, dur, sort, activeSeries]);

  const counts = useMemo(() => Object.fromEntries(themes.map((t) => [t.slug, videos.filter((v) => v.theme === t.slug).length])), [themes, videos]);
  const total = list.reduce((s, v) => s + v.duration, 0);

  function setViewMode(m: "grid" | "list") {
    setView(m);
    try {
      localStorage.setItem("catalog:view", m);
    } catch {}
  }

  return (
    <div className="mx-auto max-w-[1320px] px-5 md:px-8">
      {/* Séries */}
      <div className="mask-fade-x -mx-5 overflow-x-auto px-5 pb-2 md:-mx-8 md:px-8" data-lenis-prevent-wheel>
        <ul className="flex w-max gap-3">
          {series.map((s) => (
            <li key={s.slug}>
              <button
                type="button"
                onClick={() => setSer(ser === s.slug ? null : s.slug)}
                className={`group flex items-center gap-3 rounded-2xl p-2 pe-4 text-start ring-1 transition ${ser === s.slug ? "bg-accent text-accent-ink ring-accent" : "bg-card text-ink ring-line hover:ring-gold/50"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={videoThumb(s.ids[0], "mq")} alt="مشهد من السلسلة" loading="lazy" className="h-12 w-20 rounded-lg object-cover [filter:grayscale(.5)_sepia(.3)]" />
                <span>
                  <span className="block max-w-[220px] truncate text-sm">{s.title}</span>
                  <span className={`block text-xs ${ser === s.slug ? "opacity-80" : "text-ink-3"}`}>
                    {s.subtitle} · {ar(s.ids.length)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Barre de filtres */}
      <div className="sticky top-[72px] z-30 -mx-5 mt-6 border-y border-line bg-paper/85 px-5 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث في عناوين المحاضرات…"
              className="h-11 w-full rounded-full bg-card ps-11 pe-4 text-ink ring-1 ring-line outline-none transition placeholder:text-ink-3 focus:ring-gold"
            />
          </label>
          {!activeSeries && (
            <>
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="الترتيب" className="h-11 rounded-full bg-card px-4 text-ink ring-1 ring-line outline-none">
                {SORTS.map((s) => (
                  <option key={s.k} value={s.k}>
                    {s.label}
                  </option>
                ))}
              </select>
              <select value={dur} onChange={(e) => setDur(e.target.value as typeof dur)} aria-label="المدة" className="h-11 rounded-full bg-card px-4 text-ink ring-1 ring-line outline-none">
                {DUR.map((d) => (
                  <option key={d.k} value={d.k}>
                    {d.label}
                  </option>
                ))}
              </select>
            </>
          )}
          <div className="flex rounded-full bg-card p-1 ring-1 ring-line">
            <button type="button" aria-label="عرض شبكي" aria-pressed={view === "grid"} onClick={() => setViewMode("grid")} className={`grid size-9 place-items-center rounded-full transition ${view === "grid" ? "bg-accent text-accent-ink" : "text-ink-3"}`}>
              <Grid2x2 className="size-4" />
            </button>
            <button type="button" aria-label="عرض قائمة" aria-pressed={view === "list"} onClick={() => setViewMode("list")} className={`grid size-9 place-items-center rounded-full transition ${view === "list" ? "bg-accent text-accent-ink" : "text-ink-3"}`}>
              <List className="size-4" />
            </button>
          </div>
        </div>
        {!activeSeries && (
          <LayoutGroup>
            <div className="isolate mt-3 flex flex-wrap gap-2">
              {[{ slug: null as string | null, title: "كل المحاور" }, ...themes].map((t) => {
                const on = theme === t.slug;
                return (
                  <button key={t.slug ?? "all"} type="button" onClick={() => setTheme(t.slug)} className={`relative rounded-full px-4 py-1.5 text-sm transition ${on ? "text-accent-ink" : "text-ink-2 hover:text-ink"}`}>
                    {on && <motion.span layoutId="theme-pill" className="absolute inset-0 -z-10 rounded-full bg-accent" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                    {!on && <span className="absolute inset-0 -z-10 rounded-full ring-1 ring-line" />}
                    {t.title}
                    {t.slug && <span className={`ms-1.5 text-xs ${on ? "opacity-75" : "text-ink-3"}`}>{ar(counts[t.slug])}</span>}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        )}
      </div>

      {activeSeries && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 flex flex-wrap items-start justify-between gap-6 rounded-[28px] bg-deep p-7 text-deep-ink md:p-9">
          <div className="max-w-3xl">
            <p className="text-sm text-gold-2">سلسلة · {activeSeries.subtitle}</p>
            <h2 className="mt-2 font-kufi text-4xl">{activeSeries.title}</h2>
            {activeSeries.intro && <p className="mt-4 font-read text-xl leading-9 text-deep-ink/80">{activeSeries.intro}</p>}
            <p className="mt-4 text-sm text-deep-ink/75">
              {plural(list.length, "تسجيل واحد", "تسجيلان", "تسجيلات", "تسجيلًا")} · {arDurationWords(total)}
            </p>
          </div>
          <button type="button" onClick={() => setSer(null)} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm ring-1 ring-deep-ink/25 hover:bg-deep-ink/10">
            <X className="size-4" /> كل المحاضرات
          </button>
        </motion.div>
      )}

      <p className="mt-8 text-sm text-ink-3" aria-live="polite">
        {plural(list.length, "تسجيل واحد", "تسجيلان", "تسجيلات", "تسجيلًا")} · {arDurationWords(total)}
      </p>

      {view === "grid" ? (
        <motion.ul layout className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((v, i) => (
              <motion.li
                key={v.id}
                layout
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.45, delay: Math.min(i, 12) * 0.025, ease: [0.16, 1, 0.3, 1] }}
              >
                <VideoCard v={v} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <ol className="mt-6 divide-y divide-line overflow-hidden rounded-2xl bg-card ring-1 ring-line">
          {list.map((v, i) => (
            <li key={v.id}>
              <Link href={`/muhadarat/${v.id}/`} className="group flex items-center gap-4 p-3 transition hover:bg-paper-2 md:p-4">
                <span className="w-8 shrink-0 text-center card-title text-gold num">{ar(activeSeries ? (v.part ?? i + 1) : i + 1)}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={videoThumb(v.id, "mq")} alt="مشهد من التسجيل" loading="lazy" className="hidden h-14 w-24 shrink-0 rounded-lg object-cover [filter:grayscale(.45)_sepia(.25)] transition group-hover:[filter:none] sm:block" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-ink">{v.title}</span>
                  <span className="line-clamp-1 text-xs text-ink-3">{v.seriesTitle ?? v.themeTitle}</span>
                </span>
                <span className="hidden text-sm text-ink-3 md:block">{arYear(v.date)}</span>
                <span className="w-16 shrink-0 text-left text-sm text-ink-2 num" dir="ltr">
                  {arDuration(v.duration)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {!list.length && <p className="py-20 text-center text-ink-3">لا توجد محاضرات تطابق هذا البحث.</p>}
    </div>
  );
}
