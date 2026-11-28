"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  Expand,
  LayoutGrid,
  ListTree,
  Minus,
  Moon,
  Plus,
  RectangleVertical,
  Sun,
  X,
} from "lucide-react";
import CiteButton from "@/components/ui/CiteButton";
import { getProgress, saveProgress } from "@/lib/progress";
import { ar } from "@/lib/arabic";

export type ReaderBook = {
  slug: string;
  title: string;
  year: number;
  publisher: string | null;
  place: string | null;
  pageMap: [number, number][];
  toc: { t: string; p: number | null; l: number }[];
  scan: { count: number; w: number; h: number; hasBack: boolean; pdfBytes: number };
};

const pad = (n: number) => String(n).padStart(3, "0");

export default function Reader({ book }: { book: ReaderBook }) {
  const { slug, scan } = book;
  const count = scan.count;
  const src = (i: number) => `/kutub/${slug}/p/${pad(i + 1)}.webp`;
  const thumb = (i: number) => `/kutub/${slug}/t/${pad(i + 1)}.webp`;

  const printed = useCallback(
    (i: number) => {
      let off = book.pageMap[0][1];
      for (const [s, o] of book.pageMap) if (i >= s) off = o;
      const p = i + off;
      return p >= 1 ? p : null;
    },
    [book.pageMap],
  );
  const indexOfPrinted = useCallback(
    (p: number) => {
      for (let i = 0; i < count; i++) {
        const q = printed(i);
        if (q !== null && q >= p) return i;
      }
      return 0;
    },
    [count, printed],
  );

  const [index, setIndexState] = useState<number | null>(null);
  const setIndex = (i: number | ((x: number) => number)) => setIndexState((cur) => (typeof i === "function" ? i(cur ?? 0) : i));
  const [spread, setSpread] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [night, setNight] = useState(false);
  const [panel, setPanel] = useState<null | "toc" | "thumbs">(null);
  const [flip, setFlip] = useState<null | { dir: 1 | -1; from: number[]; to: number[] }>(null);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const stageRef = useRef<HTMLDivElement>(null);

  // Mode double page sur grand écran
  useEffect(() => {
    const mq = matchMedia("(min-width: 1100px)");
    const set = () => setSpread(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // Position initiale depuis l'ancre (#page-45 = page imprimée, #scan-12 = page du scan)
  useEffect(() => {
    const read = (initial: boolean) => {
      const h = decodeURIComponent(location.hash);
      const mp = h.match(/page-(\d+)/);
      const ms = h.match(/scan-(\d+)/);
      if (mp) setIndex(indexOfPrinted(Number(mp[1])));
      else if (ms) setIndex(Math.min(count - 1, Math.max(0, Number(ms[1]) - 1)));
      else if (initial) {
        const saved = getProgress(`book:${slug}`);
        setIndex(saved && saved.type === "book" ? Math.min(count - 1, saved.index) : 0);
      }
    };
    read(true);
    const onHash = () => read(false);
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, [count, indexOfPrinted, slug]);

  useEffect(() => {
    try {
      setNight(localStorage.getItem("reader:night") === "1");
    } catch {}
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, []);

  const spreadStart = (i: number) => (i === 0 ? 0 : i % 2 === 1 ? i : i - 1);
  const pagesAt = useCallback(
    (i: number): number[] => {
      if (!spread) return [i];
      const s = spreadStart(i);
      if (s === 0) return [0];
      return s + 1 < count ? [s, s + 1] : [s];
    },
    [spread, count],
  );
  const visible = pagesAt(index ?? 0);
  const current = visible[0];
  const cur = printed(current);

  // Ancre + progression
  useEffect(() => {
    if (index === null) return;
    const p = printed(current);
    const hash = p ? `#page-${p}` : `#scan-${current + 1}`;
    const asked = decodeURIComponent(location.hash).match(/page-(\d+)/);
    const keep = asked && visible.some((i) => printed(i) === Number(asked[1]));
    if (!keep && location.hash !== hash) history.replaceState(null, "", hash);
    const t = setTimeout(
      () => saveProgress({ type: "book", key: `book:${slug}`, slug, title: book.title, page: p, index: current, total: count, at: Date.now() }),
      600,
    );
    // Préchargement des pages voisines
    [-2, -1, 1, 2, 3].forEach((d) => {
      const j = current + d;
      if (j >= 0 && j < count) new Image().src = src(j);
    });
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, index === null]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (flip || index === null) return;
      let next: number;
      if (spread) {
        const s = spreadStart(index);
        next = dir > 0 ? (s === 0 ? 1 : s + 2) : s <= 1 ? 0 : s - 2;
      } else next = index + dir;
      if (next < 0 || next >= count || next === index) return;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const from = pagesAt(index);
      const to = pagesAt(next);
      if (spread && zoom === 1 && !reduce && from.length === 2 && to.length === 2) {
        // L'index est engagé à la fin de l'animation de feuille (voir onFlipEnd).
        pendingRef.current = next;
        setFlip({ dir, from, to });
      } else {
        setSlideDir(dir);
        setIndex(next);
      }
    },
    [flip, spread, index, count, zoom, pagesAt],
  );
  const pendingRef = useRef<number | null>(null);
  function onFlipEnd() {
    if (pendingRef.current !== null) setIndex(pendingRef.current);
    pendingRef.current = null;
    setFlip(null);
  }

  const jump = (i: number) => {
    setSlideDir(i >= (index ?? 0) ? 1 : -1);
    setIndex(Math.max(0, Math.min(count - 1, i)));
    setPanel(null);
  };

  // Clavier (RTL : flèche gauche = page suivante)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea")) return;
      if (e.key === "ArrowLeft" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowRight" || e.key === "PageUp") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Home") jump(0);
      else if (e.key === "End") jump(count - 1);
      else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(3, z + 0.5));
      else if (e.key === "-") setZoom((z) => Math.max(1, z - 0.5));
      else if (e.key === "Escape") setPanel(null);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go, count]);

  // Glisser pour tourner (tactile) / déplacer (zoom)
  const drag = useRef<{ x: number; y: number; sl: number; st: number; moved: boolean } | null>(null);
  function onPointerDown(e: React.PointerEvent) {
    const el = stageRef.current!;
    drag.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false };
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || zoom === 1) return;
    const el = stageRef.current!;
    el.scrollLeft = d.sl - (e.clientX - d.x);
    el.scrollTop = d.st - (e.clientY - d.y);
    if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 4) d.moved = true;
  }
  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d || zoom > 1) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 60 && Math.abs(e.clientY - d.y) < 80) go(dx > 0 ? 1 : -1);
  }

  const chapter = useMemo(() => {
    const p = cur ?? 0;
    let c: (typeof book.toc)[number] | null = null;
    for (const t of book.toc) if (t.p && t.p <= p && t.l === 1) c = t;
    return c;
  }, [cur, book.toc]);

  const label = (i: number) => {
    if (i === 0) return "الغلاف";
    if (scan.hasBack && i === count - 1) return "ظهر الغلاف";
    const p = printed(i);
    return p ? `ص ${ar(p)}` : "بلا ترقيم";
  };

  const ratio = scan.w / scan.h;
  const pageStyle = (n: number): React.CSSProperties => ({
    aspectRatio: `${scan.w} / ${scan.h}`,
    height: zoom === 1 ? "min(calc(100dvh - 150px), calc((100vw - 48px) / " + n * ratio + "))" : `calc((100dvh - 150px) * ${zoom})`,
  });

  const Page = ({ i, side }: { i: number; side?: "r" | "l" }) => (
    <div
      className={`relative overflow-hidden bg-[#fbf8f1] ${side === "r" ? "rounded-s-[3px] rounded-e-[1px]" : side === "l" ? "rounded-e-[3px] rounded-s-[1px]" : "rounded-[3px]"}`}
      style={pageStyle(visible.length)}
    >
      {!loaded[i] && <div className="absolute inset-0 animate-pulse bg-paper-2" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src(i)}
        alt={`${book.title} — ${label(i)}`}
        draggable={false}
        onLoad={() => setLoaded((l) => ({ ...l, [i]: true }))}
        className={`h-full w-full select-none object-contain transition-opacity duration-500 ${loaded[i] ? "opacity-100" : "opacity-0"} ${night ? "[filter:invert(.9)_sepia(.25)_hue-rotate(180deg)_brightness(.95)]" : ""}`}
      />
      {side === "r" && <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/15 to-transparent" />}
      {side === "l" && <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/15 to-transparent" />}
    </div>
  );

  // Pendant une feuille qui tourne : dessous = ancienne page du côté d'arrivée + nouvelle page du côté de départ
  let under: number[] = visible;
  if (flip) {
    const [fr, fl] = [flip.from[0], flip.from[1]];
    const [tr, tl] = [flip.to[0], flip.to[1]];
    under = flip.dir > 0 ? [fr, tl ?? -1] : [tr, fl ?? -1];
  }

  const citation = () => {
    const p = printed(current);
    return {
      text: `البوشيخي، الشاهد. ${book.title}. ${[book.place, book.publisher].filter(Boolean).join(": ")}${book.publisher || book.place ? "، " : ""}${book.year}م${p ? `، ص ${p}` : ""}.`,
      path: `/kutub/${slug}/qiraa/${p ? `#page-${p}` : `#scan-${current + 1}`}`,
    };
  };

  const btn = "grid size-10 place-items-center rounded-full text-ink-2 transition hover:bg-ink/8 hover:text-ink disabled:opacity-30";

  return (
    <div className={`fixed inset-0 z-40 flex flex-col ${night ? "bg-[#0b0f0d]" : "bg-paper-3"}`} data-reader>
      {/* Barre supérieure */}
      <div className={`relative z-20 flex h-16 shrink-0 items-center gap-2 border-b px-3 md:px-5 ${night ? "border-white/10 bg-[#101614] text-[#d9d2c3]" : "border-line bg-paper/90 backdrop-blur"}`}>
        <Link href={`/kutub/${slug}/`} className={btn} aria-label="العودة إلى صفحة الكتاب">
          <X className="size-5" />
        </Link>
        <div className="min-w-0 flex-1 px-1">
          <p className="truncate font-kufi text-[1.05rem] text-ink">{book.title}</p>
          <p className="truncate text-xs text-ink-3">{chapter?.t ?? "أ.د. الشاهد البوشيخي"}</p>
        </div>
        <span className="hidden rounded-full bg-ink/5 px-3 py-1.5 text-sm text-ink-2 sm:inline num">
          {visible.map(label).join(" – ")} <span className="text-ink-3">· {ar(current + 1)}/{ar(count)}</span>
        </span>
        <div className="flex items-center">
          <button type="button" className={`${btn} hidden md:grid`} onClick={() => setSpread((s) => !s)} aria-label={spread ? "صفحة واحدة" : "صفحتان"}>
            {spread ? <RectangleVertical className="size-[18px]" /> : <Columns2 className="size-[18px]" />}
          </button>
          <button type="button" className={btn} onClick={() => setZoom((z) => Math.max(1, z - 0.5))} disabled={zoom <= 1} aria-label="تصغير">
            <Minus className="size-[18px]" />
          </button>
          <span className="hidden w-10 text-center text-xs text-ink-3 sm:inline num">{ar(Math.round(zoom * 100))}٪</span>
          <button type="button" className={btn} onClick={() => setZoom((z) => Math.min(3, z + 0.5))} disabled={zoom >= 3} aria-label="تكبير">
            <Plus className="size-[18px]" />
          </button>
          <button
            type="button"
            className={btn}
            onClick={() =>
              setNight((n) => {
                try {
                  localStorage.setItem("reader:night", n ? "0" : "1");
                } catch {}
                return !n;
              })
            }
            aria-label={night ? "وضع النهار" : "وضع الليل"}
          >
            {night ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </button>
          <button type="button" className={`${btn} ${panel === "toc" ? "bg-ink/10 text-ink" : ""}`} onClick={() => setPanel((p) => (p === "toc" ? null : "toc"))} aria-label="الفهرس">
            <ListTree className="size-[18px]" />
          </button>
          <button type="button" className={`${btn} ${panel === "thumbs" ? "bg-ink/10 text-ink" : ""}`} onClick={() => setPanel((p) => (p === "thumbs" ? null : "thumbs"))} aria-label="مصغرات الصفحات">
            <LayoutGrid className="size-[18px]" />
          </button>
          <span className="hidden md:inline">
            <CiteButton citation={citation} label="" className={btn} />
          </span>
          <a href={`/kutub/${slug}/${slug}.pdf`} download className={`${btn} hidden md:grid`} aria-label="تحميل PDF">
            <Download className="size-[18px]" />
          </a>
          <button type="button" className={`${btn} hidden md:grid`} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())} aria-label="ملء الشاشة">
            <Expand className="size-[18px]" />
          </button>
        </div>
      </div>

      {/* Scène */}
      <div className="relative flex min-h-0 flex-1">
        <div
          ref={stageRef}
          className={`relative min-w-0 flex-1 overflow-auto ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
        >
          <div className="flex min-h-full min-w-full items-center justify-center p-4 md:p-6 [perspective:2600px]">
            {index === null ? (
              <div className="animate-pulse rounded-[3px] bg-paper-2" style={pageStyle(1)} />
            ) : flip ? (
              <div className="relative flex shadow-[0_30px_70px_-25px_rgba(0,0,0,.55)] [transform-style:preserve-3d]">
                {under[0] >= 0 && <Page i={under[0]} side={under[1] !== undefined && under[1] >= 0 ? "r" : undefined} />}
                {under[1] !== undefined && under[1] >= 0 && <Page i={under[1]} side="l" />}
                {/* La feuille qui tourne autour de la reliure */}
                <motion.div
                  className="absolute inset-y-0 w-1/2 [transform-style:preserve-3d]"
                  style={{ [flip.dir > 0 ? "left" : "right"]: 0, transformOrigin: flip.dir > 0 ? "right center" : "left center" } as React.CSSProperties}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: flip.dir > 0 ? 180 : -180 }}
                  transition={{ duration: 0.85, ease: [0.645, 0.045, 0.355, 1] }}
                  onAnimationComplete={onFlipEnd}
                >
                  <div className="absolute inset-0 [backface-visibility:hidden]">
                    <FlipFace srcUrl={src(flip.dir > 0 ? (flip.from[1] ?? flip.from[0]) : flip.from[0])} night={night} />
                  </div>
                  <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <FlipFace srcUrl={src(flip.dir > 0 ? flip.to[0] : (flip.to[1] ?? flip.to[0]))} night={night} />
                  </div>
                </motion.div>
              </div>
            ) : (
              <AnimatePresence mode="popLayout" initial={false} custom={slideDir}>
                <motion.div
                  key={visible.join("-")}
                  custom={slideDir}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: d > 0 ? -50 : 50, rotateY: d > 0 ? -8 : 8 }),
                    center: { opacity: 1, x: 0, rotateY: 0 },
                    exit: (d: number) => ({ opacity: 0, x: d > 0 ? 50 : -50, rotateY: d > 0 ? 8 : -8 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="flex shadow-[0_30px_70px_-25px_rgba(0,0,0,.55)]"
                >
                  {visible.length === 2 ? (
                    <>
                      <Page i={visible[0]} side="r" />
                      <Page i={visible[1]} side="l" />
                    </>
                  ) : (
                    <Page i={visible[0]} />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Flèches de navigation (RTL : suivante à gauche) */}
        <button type="button" onClick={() => go(-1)} disabled={current === 0} aria-label="الصفحة السابقة" className="group absolute inset-y-0 right-0 z-10 hidden w-20 items-center justify-center disabled:hidden md:flex">
          <span className="grid size-12 place-items-center rounded-full bg-paper/85 text-ink opacity-0 shadow-paper ring-1 ring-line transition group-hover:opacity-100">
            <ChevronRight className="size-6" />
          </span>
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={visible[visible.length - 1] >= count - 1}
          aria-label="الصفحة التالية"
          className="group absolute inset-y-0 left-0 z-10 hidden w-20 items-center justify-center disabled:hidden md:flex"
        >
          <span className="grid size-12 place-items-center rounded-full bg-paper/85 text-ink opacity-0 shadow-paper ring-1 ring-line transition group-hover:opacity-100">
            <ChevronLeft className="size-6" />
          </span>
        </button>

        {/* Panneau latéral */}
        <AnimatePresence>
          {panel && (
            <motion.aside
              initial={{ x: -40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -40, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-y-0 left-0 z-30 w-[min(92vw,380px)] overflow-y-auto border-e border-line bg-card p-5 shadow-lift"
            >
              {panel === "toc" ? (
                <>
                  <h2 className="flex items-center gap-2 font-kufi text-xl text-ink">
                    <ListTree className="size-5 text-gold" /> الفهرس
                  </h2>
                  <ol className="mt-4 space-y-0.5">
                    {book.toc.map((t, k) => {
                      const active = chapter?.t === t.t;
                      return (
                        <li key={k} className={t.l === 2 ? "ps-4" : ""}>
                          <button
                            type="button"
                            disabled={!t.p}
                            onClick={() => t.p && jump(indexOfPrinted(t.p))}
                            className={`flex w-full items-baseline gap-3 rounded-lg px-3 py-2 text-start transition hover:bg-paper-2 disabled:opacity-50 ${active ? "bg-gold-soft" : ""}`}
                          >
                            <span className={`flex-1 ${t.l === 1 ? "text-ink" : "text-sm text-ink-2"}`}>{t.t}</span>
                            <span className="font-kufi text-sm text-gold num">{t.p ? ar(t.p) : ""}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </>
              ) : (
                <>
                  <h2 className="flex items-center gap-2 font-kufi text-xl text-ink">
                    <LayoutGrid className="size-5 text-gold" /> الصفحات
                  </h2>
                  <ul className="mt-4 grid grid-cols-3 gap-3">
                    {Array.from({ length: count }, (_, i) => (
                      <li key={i}>
                        <button type="button" onClick={() => jump(i)} className={`group block w-full rounded-md p-1 transition ${visible.includes(i) ? "bg-gold-soft ring-2 ring-gold" : "hover:bg-paper-2"}`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={thumb(i)} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-sm bg-white object-contain shadow-sm" />
                          <span className="mt-1 block text-center text-[0.68rem] text-ink-3 num">{label(i)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Barre de progression */}
      <div className={`relative z-20 flex h-[68px] shrink-0 items-center gap-4 border-t px-4 md:px-8 ${night ? "border-white/10 bg-[#101614]" : "border-line bg-paper/90 backdrop-blur"}`}>
        <BookOpen className="hidden size-5 shrink-0 text-gold sm:block" />
        <ProgressBar count={count} index={current} onChange={jump} label={label} thumb={thumb} marks={book.toc.filter((t) => t.l === 1 && t.p).map((t) => ({ i: indexOfPrinted(t.p!), t: t.t }))} />
        <span className="shrink-0 text-sm text-ink-2 sm:hidden num">{label(current)}</span>
      </div>
    </div>
  );
}

function FlipFace({ srcUrl, night }: { srcUrl: string; night: boolean }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#fbf8f1]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={srcUrl} alt="" className={`h-full w-full object-contain ${night ? "[filter:invert(.9)_sepia(.25)_hue-rotate(180deg)_brightness(.95)]" : ""}`} draggable={false} />
      <div className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-black/10" />
    </div>
  );
}

function ProgressBar({
  count,
  index,
  onChange,
  label,
  thumb,
  marks,
}: {
  count: number;
  index: number;
  onChange: (i: number) => void;
  label: (i: number) => string;
  thumb: (i: number) => string;
  marks: { i: number; t: string }[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const at = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (r.right - clientX) / r.width)); // RTL : début à droite
    return Math.round(f * (count - 1));
  };
  const pct = (i: number) => (count > 1 ? (i / (count - 1)) * 100 : 0);
  return (
    <div
      ref={ref}
      className="relative h-8 flex-1 cursor-pointer touch-none"
      role="slider"
      aria-label="الانتقال إلى صفحة"
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={index + 1}
      aria-valuetext={label(index)}
      tabIndex={0}
      onPointerMove={(e) => setHover(at(e.clientX))}
      onPointerLeave={() => setHover(null)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onChange(at(e.clientX));
      }}
    >
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ink/10" />
      <div className="absolute right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gold transition-[width] duration-500" style={{ width: `${pct(index)}%` }} />
      {marks.map((m) => (
        <span key={m.i + m.t} title={m.t} className="absolute top-1/2 size-1.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-ink/40" style={{ right: `${pct(m.i)}%` }} />
      ))}
      <span className="absolute top-1/2 size-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-gold shadow ring-4 ring-gold/25 transition-[right] duration-500" style={{ right: `${pct(index)}%` }} />
      {hover !== null && (
        <div className="pointer-events-none absolute bottom-9 translate-x-1/2 rounded-lg bg-card p-1.5 shadow-lift ring-1 ring-line" style={{ right: `${pct(hover)}%` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumb(hover)} alt="" className="h-28 w-auto rounded bg-white" />
          <span className="mt-1 block text-center text-xs text-ink-2 num">{label(hover)}</span>
        </div>
      )}
    </div>
  );
}
