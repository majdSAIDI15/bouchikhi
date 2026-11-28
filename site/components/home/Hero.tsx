"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { ArrowDown, MessageCircleQuestion, Search, Sparkles } from "lucide-react";
import NameMark from "@/components/ui/NameMark";
import { Rosette, ZelligePattern } from "@/components/ui/Zellige";
import { Magnetic, SplitWords } from "@/components/ui/motion";
import { openSearch } from "@/components/site/nav";
import { ar } from "@/lib/arabic";

gsap.registerPlugin(DrawSVGPlugin, useGSAP);

export type HeroQuote = { text: string; label: string; href: string };

export default function Hero({ quotes, words }: { quotes: HeroQuote[]; words: number }) {
  const root = useRef<HTMLElement>(null);
  const [qi, setQi] = useState(0);
  const [ready, setReady] = useState(false);
  const { scrollY } = useScroll();
  const yPortrait = useTransform(scrollY, [0, 800], [0, 110]);
  const yText = useTransform(scrollY, [0, 800], [0, -60]);
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const rx = useTransform(mx, (v) => v * -14);
  const ry = useTransform(my, (v) => v * -10);

  useGSAP(
    () => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const paths = gsap.utils.toArray<SVGPathElement>(".hero-name .name-path");
      const lines = gsap.utils.toArray<SVGElement>(".hero-rosette .z-line");
      if (reduce) {
        gsap.set(paths, { fillOpacity: 1, strokeWidth: 0 });
        gsap.set(".hero-fade", { opacity: 1, y: 0 });
        gsap.set(".hero-rosette", { visibility: "visible" });
        setReady(true);
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onComplete: () => setReady(true) });
      tl.set(paths, { fillOpacity: 0, strokeWidth: 9 })
        .from(lines, { drawSVG: 0, duration: 2.4, stagger: 0.035, ease: "power3.inOut" }, 0)
        .from(paths, { drawSVG: 0, duration: 1.15, stagger: 0.07 }, 0.25)
        .to(paths, { fillOpacity: 1, duration: 0.9, stagger: 0.03, ease: "power1.out" }, ">-0.7")
        .to(paths, { strokeWidth: 0, duration: 0.6 }, "<0.3")
        .fromTo(".hero-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: "expo.out" }, 1.1);
      gsap.set(".hero-rosette", { visibility: "visible" });
      setTimeout(() => setReady(true), 1600);
    },
    { scope: root },
  );

  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => setQi((i) => (i + 1) % quotes.length), 9000);
    return () => clearInterval(id);
  }, [ready, quotes.length]);

  const q = quotes[qi];

  return (
    <section
      ref={root}
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-28 pb-16"
      onPointerMove={(e) => {
        mx.set(e.clientX / innerWidth - 0.5);
        my.set(e.clientY / innerHeight - 0.5);
      }}
    >
      <ZelligePattern id="hero-z" className="absolute inset-0 -z-20 text-ink [mask-image:radial-gradient(ellipse_at_20%_40%,black,transparent_65%)]" size={92} opacity={0.07} />
      <div className="absolute -z-10 h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(closest-side,var(--gold-soft),transparent)] [left:-18vmax] [top:-12vmax]" />

      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-14 px-5 md:px-8 lg:grid-cols-[1.08fr_0.92fr]">
        <motion.div style={{ y: yText }} className="relative order-2 min-w-0 lg:order-1">
          <p className="hero-fade flex items-center gap-3 text-sm text-ink-3">
            <span className="h-px w-10 bg-gold" />
            أستاذ التعليم العالي · فاس
          </p>
          <h1 className="mt-6">
            <span className="sr-only">الدكتور الشاهد البوشيخي</span>
            <NameMark className="hero-name h-auto w-full max-w-[620px] fill-ink stroke-ink [stroke-linejoin:round]" />
          </h1>
          <p className="hero-fade mt-7 max-w-xl text-pretty font-read text-[1.35rem] leading-10 text-ink-2">
            عالمٌ مغربي في <strong className="font-bold text-ink">الدراسة المصطلحية</strong> والقرآن الكريم، أدار معهد الدراسات المصطلحية بفاس منذ تأسيسه، وخطّط لمشروع المعجم التاريخي للمصطلحات العلمية.
          </p>

          <figure className="hero-fade relative mt-9 max-w-xl border-s-2 border-gold/70 ps-6">
            <div className="min-h-[6.6rem]">
              <AnimatePresence mode="wait">
                <motion.blockquote key={qi} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }} transition={{ duration: 0.45 }} className="font-read text-[1.28rem] leading-9 text-ink">
                  <SplitWords text={q.text} trigger={ready} stagger={0.03} />
                </motion.blockquote>
              </AnimatePresence>
            </div>
            <figcaption className="mt-3 flex items-center gap-3 text-sm text-ink-3">
              <Link href={q.href} className="ink-link hover:text-ink">
                {q.label}
              </Link>
              <span className="flex gap-1.5" role="tablist" aria-label="اختيار الاقتباس">
                {quotes.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === qi}
                    aria-label={`اقتباس ${ar(i + 1)}`}
                    onClick={() => setQi(i)}
                    className={`h-1.5 rounded-full transition-all duration-500 ${i === qi ? "w-6 bg-gold" : "w-1.5 bg-ink/20 hover:bg-ink/40"}`}
                  />
                ))}
              </span>
            </figcaption>
          </figure>

          <div className="hero-fade mt-10 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.2}>
              <button
                type="button"
                onClick={() => openSearch()}
                className="group flex h-14 min-w-[min(100%,340px)] items-center gap-3 rounded-full bg-card ps-5 pe-2 text-ink-3 shadow-paper ring-1 ring-line transition hover:ring-gold/60"
              >
                <Search className="size-5 text-gold transition-transform duration-500 group-hover:rotate-[-15deg] group-hover:scale-110" />
                <span className="flex-1 text-start">ابحث في {ar(Math.round(words / 1000))} ألف كلمة…</span>
                <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-ink transition group-hover:scale-105">
                  <Sparkles className="size-4" />
                </span>
              </button>
            </Magnetic>
            <Link href="/is-al/" className="group inline-flex h-14 items-center gap-2 rounded-full px-5 text-ink-2 ring-1 ring-line transition hover:bg-deep hover:text-deep-ink">
              <MessageCircleQuestion className="size-5 text-gold" />
              اسأل
              <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs text-gold group-hover:bg-gold-2/25 group-hover:text-gold-2">قريبًا</span>
            </Link>
          </div>
        </motion.div>

        <motion.div style={{ y: yPortrait }} className="relative order-1 mx-auto w-full max-w-[470px] lg:order-2">
          <Portrait rx={rx} ry={ry} />
        </motion.div>
      </div>

      <a href="#parcours" className="hero-fade absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-ink-3 md:flex">
        تابع
        <span className="relative h-10 w-px overflow-hidden bg-line-2">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-gold" />
        </span>
        <ArrowDown className="sr-only" />
      </a>
    </section>
  );
}

function Portrait({ rx, ry }: { rx: ReturnType<typeof useTransform<number, number>>; ry: ReturnType<typeof useTransform<number, number>> }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="relative aspect-[4/5]">
      {/* Arc doré extérieur */}
      <div className="absolute -inset-3 rounded-t-[999px] border border-gold/45" />
      <div className="absolute -inset-6 rounded-t-[999px] border border-gold/20" />
      <div
        ref={ref}
        className="portrait-reveal group/p relative h-full overflow-hidden rounded-t-[999px] bg-deep shadow-lift"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--px", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--py", `${e.clientY - r.top}px`);
        }}
      >
        <ZelligePattern id="arch-z" className="absolute inset-0 text-gold-2" size={46} opacity={0.16} />
        <div className="hero-rosette absolute left-1/2 top-[30%] w-[118%] -translate-x-1/2 -translate-y-1/2 text-gold-2/70">
          <div className="animate-spin-slow">
            <Rosette className="h-auto w-full" />
          </div>
        </div>
        <motion.div style={{ x: rx, y: ry }} className="absolute inset-x-[-8%] bottom-0 top-[12%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/interview-ink.webp" alt="الدكتور الشاهد البوشيخي" className="absolute inset-0 h-full w-full object-cover object-[46%_0%]" fetchPriority="high" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/interview.webp" alt="" aria-hidden className="portrait-color absolute inset-0 h-full w-full object-cover object-[46%_0%]" draggable={false} />
        </motion.div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep via-deep/40 to-transparent" />
        <p className="absolute bottom-5 start-6 hidden text-xs text-deep-ink/75 [@media(hover:hover)]:block">مرّر المؤشر لإظهار الألوان</p>
      </div>
    </div>
  );
}
