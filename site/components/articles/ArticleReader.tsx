"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Link2, ListTree, Quote, Type } from "lucide-react";
import { copy } from "@/components/ui/CiteButton";
import { getProgress, saveProgress } from "@/lib/progress";
import { ar } from "@/lib/arabic";

type Prefs = { size: number; leading: number; width: number; theme: "paper" | "sepia" | "night" };
const DEFAULT: Prefs = { size: 1, leading: 1, width: 1, theme: "paper" };
const SIZES = ["1.15rem", "1.32rem", "1.5rem", "1.72rem"];
const LEADINGS = ["1.85", "2.05", "2.35"];
const WIDTHS = ["34rem", "42rem", "52rem"];

export default function ArticleReader({
  slug,
  title,
  citeBase,
  headings,
  children,
}: {
  slug: string;
  title: string;
  citeBase: string;
  headings: { id: string; text: string }[];
  children: ReactNode;
}) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  const [panel, setPanel] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [tool, setTool] = useState<{ top: number; id: string; n: number } | null>(null);
  const [resume, setResume] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: body, offset: ["start 120px", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem("read:prefs") || "null");
      if (p) setPrefs({ ...DEFAULT, ...p });
    } catch {}
    const prev = getProgress(`article:${slug}`);
    if (prev && prev.type === "article" && prev.block > 3 && prev.ratio < 0.95 && !location.hash) setResume(prev.block);
  }, [slug]);

  function update(p: Partial<Prefs>) {
    setPrefs((cur) => {
      const n = { ...cur, ...p };
      try {
        localStorage.setItem("read:prefs", JSON.stringify(n));
      } catch {}
      return n;
    });
  }

  // Suivi du paragraphe courant (reprise) et de l'intertitre actif (sommaire)
  useEffect(() => {
    const paras = Array.from(body.current!.querySelectorAll<HTMLElement>(".para"));
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = innerHeight * 0.3;
        let cur = paras[0];
        for (const p of paras) {
          if (p.getBoundingClientRect().top < y) cur = p;
          else break;
        }
        if (!cur) return;
        const n = Number(cur.dataset.n);
        let h: string | null = null;
        for (const p of paras) {
          if (Number(p.dataset.n) > n) break;
          if (p.dataset.h) h = p.id;
        }
        setActive(h);
        const ratio = Math.min(1, n / paras.length);
        saveProgress({ type: "article", key: `article:${slug}`, slug, title, ratio, block: n, at: Date.now() });
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [slug, title]);

  function onOver(e: React.MouseEvent) {
    const p = (e.target as HTMLElement).closest<HTMLElement>(".para");
    if (!p || !body.current) return;
    const top = p.offsetTop;
    if (tool?.id !== p.id) setTool({ top, id: p.id, n: Number(p.dataset.n) });
  }

  const vars = {
    "--read-size": SIZES[prefs.size],
    "--read-leading": LEADINGS[prefs.leading],
    "--read-width": WIDTHS[prefs.width],
  } as React.CSSProperties;

  return (
    <div data-read-theme={prefs.theme === "paper" ? undefined : prefs.theme} className="bg-paper text-ink transition-colors duration-500" style={vars}>
      <motion.div className="fixed inset-x-0 top-0 z-[55] h-[3px] origin-right bg-gold" style={{ scaleX: progress }} />

      <div className="relative mx-auto grid max-w-[1320px] gap-10 px-5 md:px-8 lg:grid-cols-[230px_1fr_230px]">
        {/* Sommaire */}
        <aside className="hidden lg:block">
          {headings.length > 1 && (
            <nav aria-label="أقسام المقالة" className="sticky top-28">
              <p className="flex items-center gap-2 text-sm text-ink-3">
                <ListTree className="size-4 text-gold" /> في هذه المقالة
              </p>
              <ol className="mt-4 space-y-1 border-s border-line">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className={`-ms-px block border-s-2 py-1.5 ps-4 text-sm leading-6 transition ${active === h.id ? "border-gold text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}
                    >
                      <span className="line-clamp-2">{h.text}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </aside>

        {/* Corps */}
        <div className="min-w-0">
          <AnimatePresence>
            {resume && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mx-auto mb-8 flex max-w-[var(--read-width)] items-center justify-between gap-3 rounded-2xl bg-gold-soft p-4 text-sm text-ink ring-1 ring-gold/40">
                <span>توقفتَ عند الفقرة {ar(resume)}. أتتابع القراءة؟</span>
                <span className="flex gap-2">
                  <a href={`#p-${resume}`} onClick={() => setResume(null)} className="rounded-full bg-accent px-4 py-1.5 text-accent-ink">
                    تابع
                  </a>
                  <button type="button" onClick={() => setResume(null)} className="rounded-full px-3 py-1.5 text-ink-2 ring-1 ring-line">
                    من البداية
                  </button>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={body} className="relative mx-auto max-w-[var(--read-width)]" onMouseOver={onOver} onMouseLeave={() => setTool(null)}>
            {children}
            <AnimatePresence>
              {tool && (
                <motion.div
                  key="tool"
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0, top: tool.top }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute -end-14 hidden flex-col gap-1 md:flex"
                >
                  <button
                    type="button"
                    title="نسخ رابط الفقرة"
                    aria-label="نسخ رابط الفقرة"
                    onClick={() => copy(`${location.origin}/maqalat/${slug}/#${tool.id}`, `نُسخ رابط الفقرة ${ar(tool.n)}`)}
                    className="grid size-9 place-items-center rounded-full bg-card text-ink-3 ring-1 ring-line transition hover:text-gold"
                  >
                    <Link2 className="size-4" />
                  </button>
                  <button
                    type="button"
                    title="استشهد بهذه الفقرة"
                    aria-label="استشهد بهذه الفقرة"
                    onClick={() => copy(`${citeBase}، الفقرة ${tool.n}.\n${location.origin}/maqalat/${slug}/#${tool.id}`, "نُسخ المرجع مع رقم الفقرة")}
                    className="grid size-9 place-items-center rounded-full bg-card text-ink-3 ring-1 ring-line transition hover:text-gold"
                  >
                    <Quote className="size-4" />
                  </button>
                  <span className="mt-1 text-center text-[0.65rem] text-ink-3 num">¶{ar(tool.n)}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Réglages */}
        <aside className="order-first lg:order-none">
          <div className="sticky top-28 flex justify-end lg:block">
            <button
              type="button"
              onClick={() => setPanel((p) => !p)}
              aria-expanded={panel}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-2 ring-1 ring-line transition hover:bg-ink/5"
            >
              <Type className="size-4 text-gold" /> إعدادات القراءة
            </button>
            <AnimatePresence>
              {panel && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute end-0 top-12 z-40 w-72 rounded-2xl bg-card p-5 shadow-lift ring-1 ring-line lg:start-0 lg:end-auto"
                >
                  <Setting label="حجم الخط" value={prefs.size} max={SIZES.length - 1} onChange={(v) => update({ size: v })} glyph={["أ", "أ", "أ", "أ"]} />
                  <Setting label="تباعد الأسطر" value={prefs.leading} max={LEADINGS.length - 1} onChange={(v) => update({ leading: v })} />
                  <Setting label="عرض العمود" value={prefs.width} max={WIDTHS.length - 1} onChange={(v) => update({ width: v })} />
                  <p className="mt-4 text-xs text-ink-3">لون الصفحة</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        ["paper", "ورقي", "#f3ead8", "#1e1a14"],
                        ["sepia", "بنّي", "#f1e2c2", "#3b2a17"],
                        ["night", "ليلي", "#0e1311", "#d9d2c3"],
                      ] as const
                    ).map(([k, l, bg, fg]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => update({ theme: k })}
                        className={`rounded-xl py-2 text-sm ring-2 transition ${prefs.theme === k ? "ring-gold" : "ring-transparent"}`}
                        style={{ background: bg, color: fg }}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Setting({ label, value, max, onChange, glyph }: { label: string; value: number; max: number; onChange: (v: number) => void; glyph?: string[] }) {
  return (
    <div className="mb-4">
      <p className="text-xs text-ink-3">{label}</p>
      <div className="mt-2 flex gap-1 rounded-full bg-paper-2 p-1">
        {Array.from({ length: max + 1 }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i)}
            aria-pressed={value === i}
            className={`h-8 flex-1 rounded-full font-read transition ${value === i ? "bg-accent text-accent-ink" : "text-ink-2 hover:bg-ink/5"}`}
            style={glyph ? { fontSize: `${0.8 + i * 0.18}rem` } : undefined}
          >
            {glyph ? glyph[i] : <span className="mx-auto block w-4 border-t border-current" style={{ marginBlock: 2 + i }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
