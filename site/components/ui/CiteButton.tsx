"use client";

import { AnimatePresence, motion } from "motion/react";
import { Copy, Quote, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "@/components/site/nav";

export type Citation = {
  /** Référence formatée en arabe, sans l'URL. */
  text: string;
  /** Chemin interne (permalien) ; l'origine est ajoutée côté client. */
  path: string;
  bibtex?: string;
};

export async function copy(text: string, message = "تم النسخ") {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  toast(message);
}

export default function CiteButton({
  citation,
  label = "استشهد",
  className = "",
  compact = false,
}: {
  citation: Citation | (() => Citation);
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [c, setC] = useState<Citation | null>(null);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(location.origin), []);

  function show() {
    setC(typeof citation === "function" ? citation() : citation);
    setOpen(true);
  }

  const url = c ? `${origin}${c.path}` : "";
  const full = c ? `${c.text}\n${url}` : "";

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={label ? undefined : "استشهد بهذه الصفحة"}
        title={label ? undefined : "استشهد"}
        className={
          className ||
          `inline-flex items-center gap-2 rounded-full ${compact ? "px-3 py-1.5 text-sm" : "px-5 py-3"} text-ink-2 ring-1 ring-line transition hover:bg-ink/5 hover:text-ink`
        }
      >
        <Quote className="size-4 text-gold" />
        {label}
      </button>
      <AnimatePresence>
        {open && c && (
          <motion.div className="fixed inset-0 z-[75] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-deep/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="الاستشهاد"
              initial={{ y: 20, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 10, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="relative w-full max-w-xl rounded-[28px] bg-card p-6 shadow-lift ring-1 ring-line md:p-8"
            >
              <button type="button" aria-label="إغلاق" onClick={() => setOpen(false)} className="absolute left-4 top-4 grid size-9 place-items-center rounded-full text-ink-3 hover:bg-ink/5">
                <X className="size-4" />
              </button>
              <h2 className="flex items-center gap-2 card-title text-2xl text-ink">
                <Quote className="size-5 text-gold" />
                استشهد بهذا المصدر
              </h2>
              <p className="mt-5 text-xs text-ink-3">المرجع</p>
              <div className="mt-2 rounded-2xl bg-paper-2 p-4 font-read text-xl leading-9 text-ink ring-1 ring-line">
                {c.text}
                <span className="mt-1 block break-all font-ui text-sm text-link" dir="ltr">
                  {url}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => copy(full, "نُسخ المرجع")} className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-accent-ink transition hover:bg-accent-2">
                  <Copy className="size-4" /> نسخ المرجع
                </button>
                <button type="button" onClick={() => copy(url, "نُسخ الرابط الدائم")} className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-ink-2 ring-1 ring-line hover:bg-ink/5">
                  نسخ الرابط الدائم
                </button>
                {c.bibtex && (
                  <button type="button" onClick={() => copy(c.bibtex!.replace("{URL}", url), "نُسخ BibTeX")} className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-ink-2 ring-1 ring-line hover:bg-ink/5">
                    BibTeX
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
