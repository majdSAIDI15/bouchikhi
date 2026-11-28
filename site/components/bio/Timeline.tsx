"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BookOpen, Briefcase, GraduationCap, Sprout } from "lucide-react";
import { Counter } from "@/components/ui/motion";
import { ar } from "@/lib/arabic";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type TimelineItem = {
  year: number;
  to?: number;
  title: string;
  text: string;
  kind: "life" | "study" | "work" | "book";
  photo?: string;
  books?: { slug: string; title: string }[];
};

const ICON = { life: Sprout, study: GraduationCap, work: Briefcase, book: BookOpen };
const PHOTO_LABEL: Record<string, string> = {
  "era-1990s": "في التسعينيات (تسجيل مرئي)",
  "era-1995": "سنة ١٩٩٥ (تسجيل مرئي)",
  "era-2001": "سنة ٢٠٠١ (تسجيل مرئي)",
  "grey-cap": "في إحدى محاضراته",
  recent: "صورة حديثة (مؤسسة مبدع)",
};

export default function Timeline({ items }: { items: TimelineItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".tl-progress", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 60%", end: "bottom 60%", scrub: 0.6 } });
        gsap.utils.toArray<HTMLElement>(".tl-item").forEach((el) => {
          gsap.fromTo(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
          const dot = el.querySelector(".tl-dot");
          if (dot)
            ScrollTrigger.create({
              trigger: el,
              start: "top 60%",
              onEnter: () => dot.classList.add("is-on"),
              onLeaveBack: () => dot.classList.remove("is-on"),
            });
          const img = el.querySelector(".tl-photo");
          if (img) gsap.fromTo(img, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 75%" } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative mx-auto max-w-[1100px]">
      <div className="absolute inset-y-0 right-[22px] w-px bg-line-2 md:right-1/2" />
      <div className="tl-progress absolute inset-y-0 right-[22px] w-[2px] origin-top bg-gradient-to-b from-gold via-gold-2 to-gold md:right-1/2 md:translate-x-[0.5px]" />
      <ol className="space-y-14 md:space-y-20">
        {items.map((it, i) => {
          const Icon = ICON[it.kind];
          const left = i % 2 === 1;
          return (
            <li key={`${it.year}-${i}`} className={`tl-item relative grid gap-6 pe-0 ps-0 md:grid-cols-2 md:gap-16`}>
              <span className="tl-dot absolute right-[22px] top-2 z-10 grid size-11 translate-x-1/2 place-items-center rounded-full bg-paper text-ink-3 ring-1 ring-line-2 transition-all duration-700 md:right-1/2">
                <Icon className="size-[18px]" />
              </span>
              <div className={`pe-16 md:pe-0 ${left ? "md:col-start-2 md:ps-14" : "md:pe-14 md:text-start"}`}>
                <p className="font-kufi text-5xl leading-none text-gold md:text-6xl">
                  <Counter value={it.year} duration={1.6} />
                  {it.to && <span className="text-3xl text-gold/60 md:text-4xl"> – {ar(it.to)}</span>}
                </p>
                <h3 className="mt-3 font-kufi text-2xl text-ink">{it.title}</h3>
                <p className="mt-2 font-read text-lg leading-9 text-ink-2">{it.text}</p>
                {it.books && it.books.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {it.books.map((b) => (
                      <li key={b.slug}>
                        <Link href={`/kutub/${b.slug}/`} className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-sm text-gold transition hover:bg-gold/25">
                          <BookOpen className="size-3.5" />
                          {b.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {it.photo && (
                <figure className={`pe-16 md:pe-0 ${left ? "md:col-start-1 md:row-start-1 md:pe-14" : "md:ps-14"}`}>
                  <div className="tl-photo relative overflow-hidden rounded-[22px] bg-deep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/photos/${it.photo}-ink.webp`} alt={PHOTO_LABEL[it.photo] ?? ""} loading="lazy" className="h-60 w-full object-cover object-top md:h-72" />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep/80 to-transparent" />
                  </div>
                  <figcaption className="mt-2 text-xs text-ink-3">{PHOTO_LABEL[it.photo]}</figcaption>
                </figure>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
