"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Layers, Play } from "lucide-react";
import { ar, arDurationWords, plural } from "@/lib/arabic";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type SeriesCard = {
  slug: string;
  title: string;
  subtitle: string;
  theme: string;
  count: number;
  seconds: number;
  thumbs: string[];
};

export default function SeriesScroller({ items, total }: { items: SeriesCard[]; total: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const t = track.current!;
        const distance = () => t.scrollWidth - innerWidth + 120;
        // En RTL le contenu déborde à gauche : on le fait glisser vers la droite (x positif).
        const tween = gsap.to(t, { x: () => distance(), ease: "none" });
        ScrollTrigger.create({
          trigger: wrap.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          animation: tween,
          invalidateOnRefresh: true,
        });
        gsap.utils.toArray<HTMLElement>(".series-card").forEach((card) => {
          gsap.fromTo(
            card.querySelector(".series-img"),
            { scale: 1.25 },
            { scale: 1, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: wrap },
  );

  return (
    <div ref={wrap} className="relative overflow-hidden bg-deep py-16 text-deep-ink lg:flex lg:h-[100svh] lg:items-center lg:py-0">
      <div ref={track} className="flex w-max gap-6 px-5 max-lg:overflow-x-auto md:px-8 lg:gap-8 lg:pe-[30vw]">
        <div className="flex w-[min(80vw,380px)] shrink-0 flex-col justify-center pe-6">
          <p className="flex items-center gap-3 text-sm text-gold-2">
            <span className="h-px w-8 bg-gold-2/60" />
            سلاسل المحاضرات
          </p>
          <h2 className="mt-4 font-kufi text-5xl leading-[1.25]">دروس متصلة، تُسمع على ترتيبها</h2>
          <p className="mt-5 font-read text-lg leading-9 text-deep-ink/75">
            {ar(total)} سلسلة جُمعت حلقاتها المتفرقة على القناة ورُتّبت، مع استئناف تلقائي من حيث توقفت.
          </p>
          <p className="mt-8 hidden text-sm text-deep-ink/50 lg:block">مرّر للأسفل للتنقل ←</p>
        </div>
        {items.map((s, i) => (
          <Link
            key={s.slug}
            href={`/muhadarat/?series=${s.slug}`}
            className="series-card group relative flex h-[440px] w-[min(82vw,360px)] shrink-0 flex-col overflow-hidden rounded-[24px] bg-deep-2 ring-1 ring-deep-ink/10 transition duration-500 hover:ring-gold-2/50 lg:h-[62vh] lg:w-[400px]"
          >
            <div className="relative h-[55%] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${s.thumbs[0]}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                className="series-img h-full w-full object-cover [filter:grayscale(.6)_sepia(.35)_brightness(.75)] transition-[filter] duration-700 group-hover:[filter:grayscale(0)_brightness(.9)]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-deep-2 via-deep-2/20 to-transparent" />
              <span className="absolute top-4 start-4 font-kufi text-6xl text-gold-2/90 num">{ar(String(i + 1).padStart(2, "0"))}</span>
              <span className="absolute bottom-4 end-4 grid size-12 place-items-center rounded-full bg-gold-2 text-deep opacity-0 transition duration-500 group-hover:opacity-100">
                <Play className="size-5 fill-current" />
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="text-xs text-gold-2">{s.theme}</p>
              <h3 className="mt-2 font-kufi text-2xl leading-snug">{s.title}</h3>
              <p className="mt-1 text-sm text-deep-ink/60">{s.subtitle}</p>
              <p className="mt-auto flex items-center gap-2 text-sm text-deep-ink/70">
                <Layers className="size-4 text-gold-2" />
                {plural(s.count, "تسجيل واحد", "تسجيلان", "تسجيلات", "تسجيلًا")} · {arDurationWords(s.seconds)}
              </p>
            </div>
          </Link>
        ))}
        <Link
          href="/muhadarat/"
          className="group flex h-[440px] w-[min(70vw,300px)] shrink-0 flex-col items-center justify-center gap-5 rounded-[24px] border border-dashed border-gold-2/40 text-center transition hover:bg-deep-2 lg:h-[62vh]"
        >
          <span className="grid size-20 place-items-center rounded-full bg-gold-2 text-deep transition-transform duration-500 group-hover:scale-110">
            <Layers className="size-8" />
          </span>
          <span className="font-kufi text-2xl">كل السلاسل والمحاضرات</span>
          <span className="text-sm text-deep-ink/60">{ar(total)} سلسلة · ١٠٥ تسجيلًا</span>
        </Link>
      </div>
    </div>
  );
}
