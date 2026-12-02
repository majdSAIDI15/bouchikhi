"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ar } from "@/lib/arabic";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Apparition douce au défilement. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
  ...rest
}: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "section" | "li" | "article" } & Omit<
  HTMLMotionProps<"div">,
  "children"
>) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Texte révélé mot par mot (jamais lettre par lettre : on préserve les liaisons arabes). */
export function SplitWords({
  text,
  className,
  delay = 0,
  stagger = 0.045,
  once = true,
  trigger,
  instant = false,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  trigger?: boolean;
  /** Affiché tel quel, sans animation d'entrée (ex. premier rendu du hero). */
  instant?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const show = trigger ?? inView;
  const words = text.split(/(\s+)/);
  let wi = 0;
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => {
        if (/^\s+$/.test(w)) return <span key={i}>{w}</span>;
        const idx = wi++;
        return (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              initial={reduce || instant ? false : { y: "105%", opacity: 0, filter: "blur(6px)" }}
              animate={show ? { y: "0%", opacity: 1, filter: "blur(0px)" } : undefined}
              transition={{ duration: 0.85, delay: delay + idx * stagger, ease: EASE }}
            >
              {w}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/** Élément attiré par le curseur. */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.6 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.6 });
  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Carte avec halo lumineux qui suit le curseur (variables CSS --mx/--my). */
export function GlowCard({ children, className = "", ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={`group/glow relative ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/glow:opacity-100"
        style={{ background: "radial-gradient(420px circle at var(--mx) var(--my), var(--gold-soft), transparent 45%)" }}
      />
      {children}
    </div>
  );
}

/** Compteur animé (chiffres arabes-indiens). */
export function Counter({ value, className, duration = 2.2, plain = false }: { value: number; className?: string; duration?: number; plain?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(plain ? value : 0);
  useEffect(() => {
    if (!inView || plain) return;
    const from = value > 1000 ? value - 60 : 0;
    const c = animate(from, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value, duration, plain]);
  return (
    <span ref={ref} className={`num ${className ?? ""}`}>
      {ar(n)}
    </span>
  );
}
