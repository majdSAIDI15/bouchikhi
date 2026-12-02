"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Quote, ShieldCheck, Sparkles } from "lucide-react";
import { Rosette } from "@/components/ui/Zellige";

const QUESTIONS = [
  "ما المقصود بالدراسة المصطلحية؟",
  "ما شروط الانتفاع بالقرآن الكريم؟",
  "كيف يُدرس مفهوم لفظ قرآني؟",
  "ما علاقة اللسان العربي بتجديد الدين؟",
  "ما المعجم التاريخي للمصطلحات القرآنية؟",
];

export default function AskTeaser() {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  useEffect(() => {
    const q = QUESTIONS[i];
    let k = 0;
    const type = setInterval(() => {
      k++;
      setTyped(q.slice(0, k));
      if (k >= q.length) clearInterval(type);
    }, 55);
    const next = setTimeout(() => setI((x) => (x + 1) % QUESTIONS.length), 4200);
    return () => {
      clearInterval(type);
      clearTimeout(next);
    };
  }, [i]);

  return (
    <section className="relative isolate overflow-hidden rounded-[28px] bg-deep px-6 py-10 text-deep-ink md:px-14 md:py-14">
      <Rosette className="absolute -left-40 -top-40 -z-10 w-[640px] text-gold-2/15 animate-spin-slow" />
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-gold-2/15 px-3 py-1 text-sm text-gold-2">
            <Sparkles className="size-4" />
            قريبًا
          </p>
          <h2 className="mt-4 font-kufi text-4xl leading-tight md:text-5xl">اسأل… والجواب من نصوصه</h2>
          <p className="mt-4 max-w-lg font-read text-xl leading-10 text-deep-ink/80">
            مساعد يجيب عن أسئلتك من كتب الدكتور البوشيخي ومحاضراته وحدها، ويتحدث <em className="not-italic text-gold-2">عن</em> أعماله لا <em className="not-italic text-gold-2">بلسانه</em>. لا جواب بلا مصدر.
          </p>
          <ul className="mt-6 hidden space-y-3 text-deep-ink/80 sm:block">
            <li className="flex items-center gap-3">
              <Quote className="size-4 text-gold-2" /> اقتباس حرفي مع رقم الصفحة أو الدقيقة
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-4 text-gold-2" /> يمتنع عن الجواب إذا لم يجد في المتن ما يسنده
            </li>
          </ul>
          <Link href="/is-al/" className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-gold-2 px-6 py-3 text-deep transition hover:bg-deep-ink">
            كيف سيعمل المساعد؟
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          </Link>
        </div>
        <div className="hidden rounded-[28px] bg-deep-2/80 p-5 ring-1 ring-deep-ink/10 backdrop-blur lg:block">
          <div className="flex h-14 items-center gap-3 rounded-2xl bg-deep px-4 ring-1 ring-deep-ink/15">
            <Sparkles className="size-5 text-gold-2" />
            <span className="text-deep-ink/90">
              {typed}
              <span className="ms-0.5 inline-block h-5 w-px translate-y-1 animate-pulse bg-gold-2" />
            </span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 1.6, duration: 0.6 }} className="mt-5 space-y-3">
              <div className="h-3 w-11/12 rounded-full bg-deep-ink/10" />
              <div className="h-3 w-9/12 rounded-full bg-deep-ink/10" />
              <div className="h-3 w-10/12 rounded-full bg-deep-ink/10" />
              <div className="flex gap-2 pt-2">
                <span className="rounded-full bg-deep-ink/10 px-3 py-1 text-xs text-deep-ink/90">[١] كتاب · ص ٤٥</span>
                <span className="rounded-full bg-deep-ink/10 px-3 py-1 text-xs text-deep-ink/90">[٢] محاضرة · ٢١:١٤</span>
              </div>
            </motion.div>
          </AnimatePresence>
          <p className="mt-6 text-xs text-deep-ink/75">معاينة شكلية — المساعد غير مفعّل في هذا النموذج.</p>
        </div>
      </div>
    </section>
  );
}
