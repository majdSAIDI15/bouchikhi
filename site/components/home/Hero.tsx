"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { ArrowDown, Search, Sparkles } from "lucide-react";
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
  const [rotated, setRotated] = useState(false);
  const { scrollY } = useScroll();
  const yPortrait = useTransform(scrollY, [0, 800], [0, 110]);
  const yText = useTransform(scrollY, [0, 800], [0, -60]);
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const rx = useTransform(mx, (v) => v * -14);
  const ry = useTransform(my, (v) => v * -10);

  // Le nom, la bio et la recherche sont visibles dès le premier rendu. Seuls les ornements s'animent :
  // la rosace se trace, puis un reflet doré parcourt le nom déjà lisible.
  useGSAP(
    () => {
      gsap.set(".hero-rosette", { visibility: "visible" });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const paths = gsap.utils.toArray<SVGPathElement>(".hero-name .name-path");
      const lines = gsap.utils.toArray<SVGElement>(".hero-rosette .z-line");
      gsap.from(lines, { drawSVG: 0, duration: 2.4, stagger: 0.035, ease: "power3.inOut" });
      gsap
        .timeline({ delay: 0.5, defaults: { ease: "power2.inOut" } })
        .set(paths, { stroke: "var(--gold-2)", strokeWidth: 10, drawSVG: "0% 0%" })
        .to(paths, { drawSVG: "0% 45%", duration: 0.5, stagger: 0.06 })
        .to(paths, { drawSVG: "100% 100%", duration: 0.9, stagger: 0.06 }, 0.35)
        .set(paths, { strokeWidth: 0 });
    },
    { scope: root },
  );

  useEffect(() => {
    const id = setInterval(() => {
      setRotated(true);
      setQi((i) => (i + 1) % quotes.length);
    }, 9000);
    return () => clearInterval(id);
  }, [quotes.length]);

  const q = quotes[qi];

  return (
    <section
      ref={root}
      className="relative isolate flex items-center overflow-hidden pt-24 pb-12 md:pt-28 md:pb-16 lg:min-h-[100svh]"
      onPointerMove={(e) => {
        mx.set(e.clientX / innerWidth - 0.5);
        my.set(e.clientY / innerHeight - 0.5);
      }}
    >
      <ZelligePattern id="hero-z" className="absolute inset-0 -z-20 text-ink [mask-image:radial-gradient(ellipse_at_20%_40%,black,transparent_65%)]" size={92} opacity={0.07} />
      <div className="absolute -z-10 h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(closest-side,var(--gold-soft),transparent)] [left:-18vmax] [top:-12vmax]" />

      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 px-5 md:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
        <motion.div style={{ y: yText }} className="relative min-w-0">
          <p className="flex items-center gap-3 text-sm text-ink-3">
            <span className="h-px w-10 bg-gold" />
            أستاذ التعليم العالي · فاس
          </p>
          <h1 className="mt-6">
            <span className="sr-only">الدكتور الشاهد البوشيخي</span>
            <NameMark decorative className="hero-name h-auto w-full max-w-[620px] fill-ink [stroke-linecap:round] [stroke-linejoin:round]" />
          </h1>
          <p className="mt-7 max-w-xl text-pretty font-read text-xl leading-9 text-ink-2 md:text-xl md:leading-10">
            عالمٌ مغربي في <strong className="font-bold text-ink">الدراسة المصطلحية</strong> والقرآن الكريم، أدار معهد الدراسات المصطلحية بفاس منذ تأسيسه، وخطّط لمشروع المعجم التاريخي للمصطلحات العلمية.
          </p>

          <figure className="relative mt-8 max-w-xl border-s-2 border-gold/70 ps-6">
            <div className="min-h-[6.6rem]">
              <AnimatePresence mode="wait">
                <motion.blockquote key={qi} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }} transition={{ duration: 0.45 }} className="font-read text-xl leading-9 text-ink md:text-xl">
                  <SplitWords text={q.text} trigger instant={!rotated} stagger={0.03} />
                </motion.blockquote>
              </AnimatePresence>
            </div>
            <figcaption className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-ink-3">
              <Link href={q.href} className="inline-flex min-h-11 items-center hover:text-ink">
                {q.label}
              </Link>
              <span className="flex" role="tablist" aria-label="اختيار الاقتباس">
                {quotes.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === qi}
                    aria-label={`اقتباس ${ar(i + 1)}`}
                    onClick={() => {
                      setRotated(true);
                      setQi(i);
                    }}
                    className="group/dot grid h-11 min-w-6 place-items-center px-[3px]"
                  >
                    <span className={`block h-1.5 rounded-full transition-all duration-500 ${i === qi ? "w-6 bg-gold" : "w-1.5 bg-ink/25 group-hover/dot:bg-ink/45"}`} />
                  </button>
                ))}
              </span>
            </figcaption>
          </figure>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.2} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => openSearch()}
                className="group flex h-14 w-full items-center gap-3 rounded-full bg-card ps-5 pe-2 text-ink-3 shadow-paper ring-1 ring-line transition hover:ring-gold/60 sm:w-auto sm:min-w-[340px]"
              >
                <Search className="size-5 text-gold transition-transform duration-500 group-hover:rotate-[-15deg] group-hover:scale-110" />
                <span className="flex-1 text-start">ابحث في {ar(Math.round(words / 1000))} ألف كلمة…</span>
                <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-ink transition group-hover:scale-105">
                  <Sparkles className="size-4" />
                </span>
              </button>
            </Magnetic>
          </div>
        </motion.div>

        <motion.div style={{ y: yPortrait }} className="relative mx-auto w-full max-w-[250px] sm:max-w-[340px] lg:max-w-[440px]">
          <Portrait rx={rx} ry={ry} />
        </motion.div>
      </div>

      <a href="#suite" className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 px-5 py-2 text-xs text-ink-3 hover:text-ink lg:flex">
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
        <p className="absolute bottom-5 start-6 hidden text-xs text-deep-ink/80 [@media(hover:hover)_and_(pointer:fine)]:block">مرّر المؤشر لإظهار الألوان</p>
      </div>
    </div>
  );
}
