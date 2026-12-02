import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, CircleDashed, ExternalLink } from "lucide-react";
import { PageHero, PageShell } from "@/components/ui/Page";
import { Reveal } from "@/components/ui/motion";
import { articles, books, totals } from "@/lib/content";
import { ar } from "@/lib/arabic";
import photoSources from "@/content/photo-sources.json";

export const metadata: Metadata = { title: "عن المنصة" };

const DONE = [
  `${ar(totals.books)} كتب ورسائل للتصفح صفحةً صفحة (${ar(totals.pages)} صفحة) مع ترقيم الطبعة الورقية والفهارس والتعريف بكل كتاب`,
  `${ar(totals.videos)} محاضرة ودرسًا (نحو ${ar(totals.hours)} ساعة) مرتّبة في سلاسل ومحاور، مع استئناف الاستماع والروابط المؤقتة`,
  `${ar(articles.length)} مقالة بنصوصها الكاملة، مع أرقام الأعداد وروابط المصادر وروابط دائمة لكل فقرة`,
  "بحث فوري يتجاهل التشكيل ويوحّد الهمزات ويتسامح مع الأخطاء، مع بحث حرفي بين علامتي تنصيص",
  "زر «استشهد» يولّد مرجعًا جاهزًا مع الصفحة أو الدقيقة أو رقم الفقرة",
  "الوضعان النهاري والليلي، والتصفح باللمس وبلوحة المفاتيح",
];
const NEXT = [
  "التعرّف الضوئي على نصوص الكتب ومراجعتها، لتُقرأ نصًّا حيًّا قابلًا للبحث والنسخ",
  "التفريغ النصي المتزامن للمحاضرات",
  "المساعد «اسأل» المبني على المتن المراجَع وحده",
  "الحساب الشخصي: مزامنة القراءة والملاحظات بين الأجهزة",
  "صفحات «المصطلحات»: مفهوم كل مصطلح ومواضعه في الأعمال",
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageHero
        id="about-z"
        eyebrow="عن المنصة"
        title="مكتبة رقمية لأعمال الدكتور الشاهد البوشيخي"
        lead="هذا نموذج أولي يجمع ما أمكن جمعه من كتب الدكتور البوشيخي ومحاضراته ومقالاته في مكان واحد، ليُقرأ ويُسمع ويُبحث فيه ويُستشهد به. وهو تمهيد لمنصة كاملة وفق دفتر التحملات."
        crumbs={[{ label: "عن المنصة" }]}
      />
      <div className="mx-auto grid max-w-[1320px] gap-6 px-5 md:px-8 lg:grid-cols-2">
        <Reveal className="rounded-[28px] bg-card p-7 ring-1 ring-line md:p-10">
          <h2 className="card-title text-2xl text-ink">ما يتضمنه هذا النموذج</h2>
          <ul className="mt-6 space-y-4">
            {DONE.map((d) => (
              <li key={d} className="flex gap-3 text-ink-2">
                <CheckCircle2 className="mt-1 size-5 shrink-0 text-gold" />
                {d}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08} className="rounded-[28px] bg-deep p-7 text-deep-ink md:p-10">
          <h2 className="card-title text-2xl">المراحل القادمة</h2>
          <ul className="mt-6 space-y-4">
            {NEXT.map((d) => (
              <li key={d} className="flex gap-3 text-deep-ink/80">
                <CircleDashed className="mt-1 size-5 shrink-0 text-gold-2" />
                {d}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <section className="mx-auto mt-16 max-w-[1000px] space-y-10 px-5 md:px-8">
        <Reveal>
          <h2 className="font-kufi text-3xl text-ink">المصادر</h2>
          <ul className="mt-5 space-y-3 text-ink-2">
            <li>
              <strong className="font-normal text-ink">الكتب:</strong> نسخ ممسوحة ضوئيًا لـ{ar(books.length)} مؤلفات، تُعرض صفحاتها كما هي مع ملف PDF الأصلي للتحميل. بيانات النشر منقولة من صفحات الحقوق، والفهارس منقولة من فهارس الكتب.
            </li>
            <li>
              <strong className="font-normal text-ink">المحاضرات:</strong> قناة يوتيوب{" "}
              <a href="https://www.youtube.com/@simehdi2000/videos" target="_blank" rel="noreferrer" className="ink-link text-link">
                @simehdi2000 <ExternalLink className="inline size-3.5" />
              </a>
              . العناوين المعروضة منقّحة، والعنوان الأصلي مذكور في صفحة كل محاضرة.
            </li>
            <li>
              <strong className="font-normal text-ink">المقالات:</strong> أرشيف الكاتب في موقع{" "}
              <a href="https://almahajjafes.net/author/bouchikhi/" target="_blank" rel="noreferrer" className="ink-link text-link">
                جريدة المحجة
              </a>{" "}
              وموقع{" "}
              <a href="https://hiragate.com/author/chhdbochkhi/" target="_blank" rel="noreferrer" className="ink-link text-link">
                مجلة حراء
              </a>
              . حُذفت النسخ المكررة داخل المصدر الواحد، ورُبطت المقالة المنشورة في المصدرين.
            </li>
            <li>
              <strong className="font-normal text-ink">السيرة:</strong>{" "}
              <a href="https://www.mobdii.com/" target="_blank" rel="noreferrer" className="ink-link text-link">
                السيرة الذاتية المختصرة الصادرة عن مؤسسة «مبدع»
              </a>
              ، وظهر غلاف «شروط الانتفاع بالقرآن الكريم».
            </li>
            <li>
              <strong className="font-normal text-ink">النصوص التحريرية:</strong> التعريفات الموسومة بـ«تعريف تحريري» كتبها فريق المنصة اعتمادًا على الفهارس والأغلفة، وليست من كلام المؤلف. أما الاقتباسات المنسوبة إليه فمنقولة حرفيًا مع مصدرها.
            </li>
          </ul>
        </Reveal>

        <Reveal>
          <h2 className="font-kufi text-3xl text-ink">الصور</h2>
          <p className="mt-3 text-ink-2">
            لقلّة الصور المتاحة، استُخرجت صور الدكتور البوشيخي من تسجيلات محاضراته، ثم كُبّرت وفُرّغت خلفيتها ووُحّدت ألوانها، دون أي تعديل آلي لملامح الوجه. ومصدر كل صورة مذكور أدناه.
          </p>
          <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
            {photoSources.map((p) => (
              <li key={p.name} className="flex items-center gap-3 rounded-lg bg-card p-2 ring-1 ring-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/photos/${p.name}-ink.webp`} alt="" loading="lazy" className="h-12 w-16 rounded-lg bg-deep object-cover object-top" />
                <a href={p.url} target="_blank" rel="noreferrer" className="ink-link line-clamp-2 text-ink-2">
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="rounded-[28px] bg-gold-soft p-6 text-ink-2 ring-1 ring-gold/30">
          <h2 className="card-title text-xl text-ink">الحقوق</h2>
          <p className="mt-2 leading-8">
            هذا النموذج غير منشور للعموم. حقوق النصوص والتسجيلات والصور محفوظة لأصحابها، ونشر المنصة للعموم مشروط بموافقة الدكتور البوشيخي ومحيطه والناشرين المعنيين.
          </p>
          <Link href="/" className="ink-link mt-3 inline-block text-link">
            العودة إلى الرئيسية
          </Link>
        </Reveal>
      </section>
    </PageShell>
  );
}
