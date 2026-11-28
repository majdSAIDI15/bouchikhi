import type { Metadata } from "next";
import { Ban, BookOpenCheck, Filter, MessageSquareQuote, Search, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero, PageShell } from "@/components/ui/Page";
import { Reveal } from "@/components/ui/motion";
import { Rosette } from "@/components/ui/Zellige";
import { ar } from "@/lib/arabic";

export const metadata: Metadata = { title: "اسأل", description: "المساعد العلمي لأعمال الدكتور الشاهد البوشيخي — قريبًا." };

const STEPS = [
  { icon: MessageSquareQuote, title: "سؤالك", text: "بالعربية الفصحى أو بالدارجة؛ يُعاد صوغه بالفصحى قبل البحث." },
  { icon: Search, title: "البحث في المتن", text: "بحث بالمعنى وبالألفاظ معًا في الكتب والمحاضرات المراجَعة فقط." },
  { icon: Filter, title: "انتقاء الشواهد", text: "تُرتَّب المقاطع الأقرب إلى السؤال، ويُحتفظ بأوثقها صلة." },
  { icon: BookOpenCheck, title: "جواب موثَّق", text: "جواب يُسند كل جملة إلى مقطعها: رقم الصفحة أو الدقيقة، بنصه الحرفي." },
];

const SAMPLES = ["ما المقصود بالدراسة المصطلحية؟", "ما شروط الانتفاع بالقرآن الكريم عند الدكتور البوشيخي؟", "كيف يُدرس مفهوم لفظ قرآني؟", "ما المعجم التاريخي للمصطلحات القرآنية المعرّفة؟", "ما مظاهر تكريم الإنسان في القرآن؟", "ما منزلة اللسان العربي في تجديد الدين؟"];

export default function AskPage() {
  return (
    <PageShell>
      <PageHero
        id="ask-z"
        eyebrow="اسأل · قريبًا"
        title="اسأل… والجواب من نصوصه"
        lead="مساعد علمي يتحدث عن أعمال الدكتور الشاهد البوشيخي لا بلسانه: يجيب بصيغة الغائب، ويقتبس كلامه حرفيًا، ويحيل دائمًا إلى المصدر. وإذا لم يجد في المتن ما يسند الجواب، قال ذلك."
        crumbs={[{ label: "اسأل" }]}
      >
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm text-gold">
          <Sparkles className="size-4" /> غير مفعّل في هذا النموذج الأولي
        </p>
      </PageHero>

      <section className="mx-auto max-w-[1320px] px-5 md:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-deep p-6 text-deep-ink md:p-12">
          <Rosette className="absolute -bottom-52 -left-52 w-[620px] text-gold-2/12 animate-spin-slow" />
          <h2 className="relative font-kufi text-3xl">كيف سيعمل؟</h2>
          <ol className="relative mt-10 grid gap-5 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.1} className="relative rounded-[22px] bg-deep-2 p-6 ring-1 ring-deep-ink/10">
                <span className="font-kufi text-5xl text-gold-2/30 num">{ar(i + 1)}</span>
                <s.icon className="mt-3 size-7 text-gold-2" />
                <h3 className="mt-4 font-kufi text-xl">{s.title}</h3>
                <p className="mt-2 text-sm leading-7 text-deep-ink/75">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-[1320px] gap-6 px-5 md:px-8 lg:grid-cols-2">
        <Reveal className="rounded-[28px] bg-card p-7 ring-1 ring-line md:p-10">
          <h2 className="font-kufi text-2xl text-ink">أسئلة مقترحة</h2>
          <ul className="mt-6 space-y-3">
            {SAMPLES.map((q) => (
              <li key={q} className="flex items-center gap-3 rounded-2xl bg-paper-2/60 px-4 py-3 text-ink-2 ring-1 ring-line">
                <MessageSquareQuote className="size-4 shrink-0 text-gold" />
                {q}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex h-14 items-center gap-3 rounded-full bg-paper-2 px-5 text-ink-3 ring-1 ring-line" aria-disabled>
            <Sparkles className="size-5 text-gold" />
            اكتب سؤالك… (سيتاح قريبًا)
          </div>
        </Reveal>
        <Reveal delay={0.08} className="rounded-[28px] bg-card p-7 ring-1 ring-line md:p-10">
          <h2 className="font-kufi text-2xl text-ink">ضمانات الأمانة العلمية</h2>
          <ul className="mt-6 space-y-5">
            <li className="flex gap-4">
              <ShieldCheck className="mt-1 size-5 shrink-0 text-gold" />
              <span>
                <strong className="block font-normal text-ink">لا جواب بلا مصدر</strong>
                <span className="text-ink-2">كل جملة في الجواب مرتبطة بمقطع من المتن، ويتحقق النظام آليًا من وجوده.</span>
              </span>
            </li>
            <li className="flex gap-4">
              <MessageSquareQuote className="mt-1 size-5 shrink-0 text-gold" />
              <span>
                <strong className="block font-normal text-ink">الاقتباس حرفي</strong>
                <span className="text-ink-2">كلام الدكتور البوشيخي يُنقل بنصه، مع رقم الصفحة في الطبعة الورقية أو الدقيقة في المحاضرة.</span>
              </span>
            </li>
            <li className="flex gap-4">
              <Ban className="mt-1 size-5 shrink-0 text-gold" />
              <span>
                <strong className="block font-normal text-ink">حدود واضحة</strong>
                <span className="text-ink-2">لا فتاوى شخصية، ولا قضايا سياسية آنية، ولا معلومات من خارج المتن تُنسب إليه.</span>
              </span>
            </li>
          </ul>
        </Reveal>
      </section>
    </PageShell>
  );
}
