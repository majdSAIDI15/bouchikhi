"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Layers, Play } from "lucide-react";
import { ar, arDurationWords, plural } from "@/lib/arabic";
import { videoThumb } from "@/lib/thumbs";

export type SeriesCard = {
  slug: string;
  title: string;
  subtitle: string;
  theme: string;
  count: number;
  seconds: number;
  thumbs: string[];
};

/** Carrousel horizontal natif (glisser au doigt, flèches au clavier et à la souris), sans défilement forcé. */
export default function SeriesScroller({ items, total, videos }: { items: SeriesCard[]; total: number; videos: number }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  // En RTL, scrollLeft vaut 0 au début et devient négatif vers la fin.
  const update = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const pos = Math.abs(t.scrollLeft);
    setEdge({ start: pos < 8, end: pos > max - 8 });
  }, []);

  useEffect(() => {
    update();
    addEventListener("resize", update);
    return () => removeEventListener("resize", update);
  }, [update]);

  const go = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const card = t.querySelector<HTMLElement>(".series-card");
    const step = (card?.offsetWidth ?? 360) + 24;
    t.scrollBy({ left: -dir * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="relative overflow-hidden bg-deep py-16 text-deep-ink md:py-20">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 md:px-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-sm text-gold-2">
            <span className="h-px w-8 bg-gold-2/60" />
            سلاسل المحاضرات
          </p>
          <h2 className="mt-3 font-kufi text-4xl leading-[1.3] md:text-5xl">دروس متصلة، تُسمع على ترتيبها</h2>
          <p className="mt-4 font-read text-xl leading-9 text-deep-ink/80">
            {ar(total)} سلسلة جُمعت حلقاتها المتفرقة على القناة ورُتّبت، مع استئناف تلقائي من حيث توقفت.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={edge.start}
            aria-label="السلاسل السابقة"
            className="grid size-12 place-items-center rounded-full ring-1 ring-deep-ink/25 transition hover:bg-gold-2 hover:text-deep disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowRight className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={edge.end}
            aria-label="السلاسل التالية"
            className="grid size-12 place-items-center rounded-full ring-1 ring-deep-ink/25 transition hover:bg-gold-2 hover:text-deep disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowLeft className="size-5" />
          </button>
        </div>
      </div>

      <div
        ref={track}
        onScroll={update}
        className="mt-10 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:scroll-px-8 md:px-8 lg:px-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:scroll-px-[max(2rem,calc((100vw-1320px)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((s, i) => (
          <Link
            key={s.slug}
            href={`/muhadarat/?series=${s.slug}`}
            className="series-card group relative flex h-[400px] w-[min(82vw,340px)] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] bg-deep-2 ring-1 ring-deep-ink/10 transition duration-500 hover:ring-gold-2/50 lg:w-[380px]"
          >
            <div className="relative h-[52%] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={videoThumb(s.thumbs[0])}
                alt="مشهد من السلسلة"
                loading="lazy"
                className="h-full w-full scale-[1.34] object-cover [filter:grayscale(.6)_sepia(.35)_brightness(.75)] transition-[filter,transform] duration-700 group-hover:scale-[1.4] group-hover:[filter:grayscale(0)_brightness(.9)]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep-2 via-deep-2/20 to-transparent" />
              <span className="absolute top-4 start-4 font-kufi text-5xl text-gold-2/90 num">{ar(String(i + 1).padStart(2, "0"))}</span>
              <span className="absolute bottom-4 end-4 grid size-12 place-items-center rounded-full bg-gold-2 text-deep opacity-0 transition duration-500 group-hover:opacity-100">
                <Play className="size-5 fill-current" />
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs text-gold-2">{s.theme}</p>
              <h3 className="card-title mt-2 text-xl leading-snug">{s.title}</h3>
              <p className="mt-1 text-sm text-deep-ink/75">{s.subtitle}</p>
              <p className="mt-auto flex items-center gap-2 text-sm text-deep-ink/80">
                <Layers className="size-4 text-gold-2" />
                {plural(s.count, "تسجيل واحد", "تسجيلان", "تسجيلات", "تسجيلًا")} · {arDurationWords(s.seconds)}
              </p>
            </div>
          </Link>
        ))}
        <Link
          href="/muhadarat/"
          className="group flex h-[400px] w-[min(70vw,280px)] shrink-0 snap-start flex-col items-center justify-center gap-5 rounded-[28px] border border-dashed border-gold-2/40 text-center transition hover:bg-deep-2"
        >
          <span className="grid size-20 place-items-center rounded-full bg-gold-2 text-deep transition-transform duration-500 group-hover:scale-110">
            <Layers className="size-8" />
          </span>
          <span className="card-title text-2xl">كل السلاسل والمحاضرات</span>
          <span className="text-sm text-deep-ink/75">
            {ar(total)} سلسلة · {plural(videos, "تسجيل واحد", "تسجيلان", "تسجيلات", "تسجيلًا")}
          </span>
        </Link>
      </div>
    </div>
  );
}
