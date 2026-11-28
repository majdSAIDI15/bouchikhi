import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import Book3D from "@/components/books/Book3D";
import { PageHero, PageShell } from "@/components/ui/Page";
import { Reveal } from "@/components/ui/motion";
import { bio, books, totals } from "@/lib/content";
import { ar } from "@/lib/arabic";

export const metadata: Metadata = {
  title: "الكتب",
  description: "كتب الدكتور الشاهد البوشيخي ورسائله: قراءة الصفحات الممسوحة، والفهارس، والتعريف بكل كتاب.",
};

export default function BooksPage() {
  const listed = bio.bibliography.flatMap((g) => g.items);
  return (
    <PageShell>
      <PageHero
        id="books-z"
        eyebrow="المكتبة"
        title="الكتب والرسائل"
        lead={`${ar(totals.books)} مؤلفات متاحة للتصفح صفحةً صفحة (${ar(totals.pages)} صفحة)، مع فهارسها وتعريف بكل منها. النص الرقمي القابل للبحث قيد الإعداد.`}
        crumbs={[{ label: "الكتب" }]}
      />

      <section className="mx-auto max-w-[1320px] px-5 md:px-8">
        <ul className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((b, i) => (
            <Reveal as="li" key={b.slug} delay={(i % 4) * 0.07}>
              <Link href={`/kutub/${b.slug}/`} className="group flex h-full flex-col items-center rounded-[26px] px-4 pb-6 pt-10 transition-colors duration-500 hover:bg-paper-2/70">
                <ViewTransition name={`cover-${b.slug}`} share="morph" default="none">
                  <div>
                    <Book3D
                      book={{ slug: b.slug, title: b.title, kind: b.kind, coverStyle: b.coverStyle, accent: b.accent, hasBack: b.scan.hasBack, series: b.series }}
                      width={190}
                      height={272}
                      depth={b.scan.count > 150 ? 42 : 18}
                    />
                  </div>
                </ViewTransition>
                <div className="mt-9 w-full text-center">
                  <p className="text-xs text-gold">
                    {b.kind} · {ar(b.year)}
                  </p>
                  <h2 className="mt-2 text-balance font-kufi text-xl leading-snug text-ink">{b.title}</h2>
                  {b.series && <p className="mt-1 line-clamp-1 text-xs text-ink-3">{ar(b.series)}</p>}
                  <p className="mt-4 line-clamp-3 text-start font-read text-[1.02rem] leading-8 text-ink-2">{b.intro}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm text-ink-3 transition group-hover:text-ink">
                    <BookOpen className="size-4 text-gold" />
                    {ar(b.scan.count)} صفحة · الفهرس والتعريف
                    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-28 max-w-[1100px] px-5 md:px-8">
        <Reveal>
          <div className="rounded-[28px] bg-card p-7 ring-1 ring-line md:p-10">
            <h2 className="font-kufi text-3xl text-ink">المؤلفات المنشورة</h2>
            <p className="mt-2 text-ink-3">
              القائمة كما وردت في السيرة الذاتية الصادرة عن مؤسسة «مبدع». الكتب المتاحة على المنصة معلَّمة بالرابط.
            </p>
            <ol className="mt-8 divide-y divide-line">
              {listed.map((it, i) => (
                <li key={i} className="flex items-baseline gap-4 py-3">
                  <span className="w-12 shrink-0 font-kufi text-gold num">{it.year ? ar(it.year) : "—"}</span>
                  <span className="flex-1">
                    {"slug" in it && it.slug ? (
                      <Link href={`/kutub/${it.slug}/`} className="ink-link text-ink">
                        {it.title}
                      </Link>
                    ) : (
                      <span className="text-ink-2">{it.title}</span>
                    )}
                    <span className="block text-xs text-ink-3">{ar(it.pub)}</span>
                  </span>
                  {"slug" in it && it.slug && <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs text-gold">متاح</span>}
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
