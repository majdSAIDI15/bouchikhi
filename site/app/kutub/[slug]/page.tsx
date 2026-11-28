import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { ArrowLeft, BookOpen, Download, Info, ScanLine } from "lucide-react";
import BookHeroCover from "@/components/books/BookHeroCover";
import CiteButton from "@/components/ui/CiteButton";
import VideoCard from "@/components/videos/VideoCard";
import { Breadcrumbs, PageShell } from "@/components/ui/Page";
import { Reveal } from "@/components/ui/motion";
import { Ornament, ZelligePattern } from "@/components/ui/Zellige";
import { books, getBook, getVideo, scanIndex } from "@/lib/content";
import { videoCardData } from "@/lib/links";
import { ar } from "@/lib/arabic";

export const dynamicParams = false;
export function generateStaticParams() {
  return books.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/kutub/[slug]">): Promise<Metadata> {
  const b = getBook((await params).slug);
  return b ? { title: b.title, description: b.intro } : {};
}

function bookCitation(b: NonNullable<ReturnType<typeof getBook>>) {
  const pub = [b.place, b.publisher].filter(Boolean).join(": ");
  return {
    text: `البوشيخي، الشاهد. ${b.title}.${b.series ? ` (${b.series}).` : ""} ${pub ? `${pub}، ` : ""}${b.year}م.`,
    path: `/kutub/${b.slug}/`,
    bibtex: `@book{bouchikhi${b.year}${b.slug.replace(/-/g, "")},\n  author = {البوشيخي، الشاهد},\n  title = {${b.title}},\n  publisher = {${b.publisher ?? ""}},\n  address = {${b.place ?? ""}},\n  year = {${b.year}},\n  url = {{URL}}\n}`,
  };
}

export default async function BookPage({ params }: PageProps<"/kutub/[slug]">) {
  const b = getBook((await params).slug);
  if (!b) notFound();
  const face = { slug: b.slug, title: b.title, kind: b.kind, coverStyle: b.coverStyle, accent: b.accent, hasBack: b.scan.hasBack, series: b.series };
  const mb = ar((b.scan.pdfBytes / 1048576).toFixed(1)).replace(".", "٫");
  const arText = (t: string | null) => (t && !/[A-Za-z]/.test(t) ? ar(t) : t);
  const related = b.relatedVideos.map(getVideo).filter(Boolean);
  const facts: [string, string | null][] = [
    ["المؤلف", "أ.د. الشاهد البوشيخي"],
    ["النوع", b.kind],
    ["السلسلة", arText(b.series)],
    ["الناشر", b.publisher],
    ["المدينة", b.place],
    ["الطبعة", arText(b.edition)],
    ["سنة النشر", `${ar(b.year)}م`],
    ["عدد الصفحات", `${ar(b.printedPages)} صفحة (${ar(b.scan.count)} صفحة ممسوحة)`],
    ["ردمك", b.isbn],
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: b.title,
    author: { "@type": "Person", name: "الشاهد البوشيخي" },
    inLanguage: "ar",
    datePublished: String(b.year),
    numberOfPages: b.printedPages,
    publisher: b.publisher ?? undefined,
    isbn: b.isbn ?? undefined,
    description: b.intro,
  };

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative isolate overflow-hidden pt-28 pb-16 md:pt-36">
        <ZelligePattern id="bk-z" className="absolute inset-0 -z-10 text-ink [mask-image:radial-gradient(ellipse_at_80%_30%,black,transparent_65%)]" size={64} opacity={0.08} />
        <div className="absolute -z-10 h-[60vmax] w-[60vmax] rounded-full opacity-60 blur-3xl [left:-20vmax] [top:-10vmax]" style={{ background: `radial-gradient(closest-side, ${b.accent}33, transparent)` }} />
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <Breadcrumbs items={[{ href: "/kutub/", label: "الكتب" }, { label: b.title }]} />
          <div className="mt-12 grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="flex items-center gap-3 text-sm text-gold">
                <span className="h-px w-8 bg-gold/60" />
                {b.series ?? b.kind}
              </p>
              <h1 className="mt-4 text-balance font-kufi text-5xl leading-[1.25] text-ink md:text-6xl">{b.title}</h1>
              <p className="mt-3 text-lg text-ink-3">أ.د. الشاهد البوشيخي</p>
              <dl className="mt-9 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {facts
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="border-b border-line pb-3">
                      <dt className="text-xs text-ink-3">{k}</dt>
                      <dd className="mt-1 text-ink" dir={k === "ردمك" ? "ltr" : undefined} style={k === "ردمك" ? { textAlign: "right" } : undefined}>
                        {v}
                      </dd>
                    </div>
                  ))}
              </dl>
              {b.credits.length > 0 && (
                <ul className="mt-5 space-y-1 text-sm text-ink-3">
                  {b.credits.map((c) => (
                    <li key={c}>· {arText(c)}</li>
                  ))}
                </ul>
              )}
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href={`/kutub/${b.slug}/qiraa/`} className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-accent-ink shadow-paper transition hover:bg-accent-2">
                  <BookOpen className="size-5" />
                  اقرأ الكتاب
                  <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
                </Link>
                <a href={`/kutub/${b.slug}/${b.slug}.pdf`} download className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-ink-2 ring-1 ring-line transition hover:bg-ink/5 hover:text-ink">
                  <Download className="size-4 text-gold" />
                  تحميل PDF <span className="text-xs text-ink-3">({mb} م.ب)</span>
                </a>
                <CiteButton citation={bookCitation(b)} />
              </div>
            </div>
            <div className="order-first lg:order-last">
              <ViewTransition name={`cover-${b.slug}`} share="morph" default="none">
                <div>
                  <BookHeroCover book={face} depth={b.scan.count > 150 ? 56 : 24} />
                </div>
              </ViewTransition>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1320px] gap-16 px-5 md:px-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-16">
          <Reveal as="section">
            <h2 className="flex items-center gap-3 font-kufi text-3xl text-ink">
              تعريف
              <span className="group relative inline-flex items-center gap-1 rounded-full bg-gold-soft px-3 py-1 font-ui text-xs text-gold">
                <Info className="size-3.5" />
                تعريف تحريري
                <span className="pointer-events-none absolute top-full z-10 mt-2 w-64 rounded-xl bg-deep p-3 text-xs leading-6 text-deep-ink opacity-0 shadow-lift transition group-hover:opacity-100">
                  نص تعريفي كتبه فريق المنصة اعتمادًا على فهرس الكتاب وغلافه، وليس من كلام المؤلف.
                </span>
              </span>
            </h2>
            <p className="mt-6 font-read text-[1.3rem] leading-[2.1] text-ink-2">{b.intro}</p>
          </Reveal>

          {b.back && (
            <Reveal as="section" id="back" className="scroll-mt-28">
              <h2 className="font-kufi text-3xl text-ink">من ظهر الغلاف</h2>
              <p className="mt-1 text-sm text-ink-3">نص المؤلف كما ورد على الغلاف الخلفي</p>
              <figure className="relative mt-7 overflow-hidden rounded-[26px] bg-card p-7 shadow-paper ring-1 ring-line md:p-10">
                <span aria-hidden className="absolute -top-6 start-5 font-quran text-[7rem] leading-none text-gold/15">
                  «
                </span>
                {b.back.title && <p className="relative mb-4 font-kufi text-2xl text-gold">{b.back.title}</p>}
                <blockquote className="relative space-y-4 font-read text-[1.28rem] leading-[2.15] text-ink">
                  {b.back.text.split("\n").map((l, i) => (
                    <p key={i}>
                      {l.split(/(﴿[^﴾]+﴾)/).map((part, k) =>
                        part.startsWith("﴿") ? (
                          <span key={k} className="ayah">
                            {part}
                          </span>
                        ) : (
                          part
                        ),
                      )}
                    </p>
                  ))}
                </blockquote>
                <figcaption className="relative mt-6 flex items-center gap-4 border-t border-line pt-5 text-sm text-ink-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/kutub/${b.slug}/back.webp`} alt="الغلاف الخلفي" className="h-16 w-auto rounded shadow-paper" loading="lazy" />
                  <span>
                    {b.title} — الغلاف الخلفي
                    <Link href={`/kutub/${b.slug}/qiraa/#scan-${b.scan.count}`} className="ink-link ms-3 text-link">
                      عرض الصفحة الأصلية
                    </Link>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          )}

          {related.length > 0 && (
            <Reveal as="section">
              <h2 className="font-kufi text-3xl text-ink">محاضرات ذات صلة</h2>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {related.map((v) => (
                  <VideoCard key={v!.id} v={videoCardData(v!)} />
                ))}
              </div>
            </Reveal>
          )}
        </div>

        <aside>
          <Reveal className="lg:sticky lg:top-24">
            <section className="rounded-[26px] bg-card p-6 ring-1 ring-line md:p-8">
              <h2 className="flex items-center justify-between font-kufi text-2xl text-ink">
                الفهرس
                <span className="font-ui text-xs text-ink-3">الصفحة</span>
              </h2>
              <ol className="mt-5 max-h-[70vh] space-y-0.5 overflow-y-auto pe-1" data-lenis-prevent>
                {b.toc.map((t, i) => {
                  const idx = t.p ? scanIndex(b, t.p) : null;
                  const inner = (
                    <>
                      <span className={`flex-1 ${t.l === 1 ? "text-ink" : "text-ink-2 text-[0.95rem]"}`}>{t.t}</span>
                      <span className="mx-2 hidden flex-1 border-b border-dotted border-line-2 sm:block" />
                      <span className="w-10 shrink-0 text-left font-kufi text-gold num">{t.p ? ar(t.p) : "—"}</span>
                    </>
                  );
                  return (
                    <li key={i} className={t.l === 2 ? "ps-5" : ""}>
                      {idx !== null ? (
                        <Link href={`/kutub/${b.slug}/qiraa/#page-${t.p}`} className="group relative flex items-baseline rounded-lg px-2 py-2 transition hover:bg-paper-2">
                          {inner}
                          <span className="pointer-events-none absolute end-full top-1/2 z-20 me-3 hidden -translate-y-1/2 scale-95 opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100 lg:block">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={`/kutub/${b.slug}/t/${String(idx + 1).padStart(3, "0")}.webp`} alt="" loading="lazy" className="h-48 w-auto rounded-md bg-white shadow-lift ring-1 ring-line" />
                          </span>
                        </Link>
                      ) : (
                        <span className="flex items-baseline px-2 py-2">{inner}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
            <p className="mt-4 flex items-start gap-2 px-2 text-xs leading-6 text-ink-3">
              <ScanLine className="mt-1 size-4 shrink-0 text-gold" />
              تُعرض صفحات النسخة الممسوحة مع ترقيم الطبعة الورقية للاستشهاد. {b.scanNote ?? ""}
            </p>
          </Reveal>
        </aside>
      </div>

      <section className="mx-auto mt-24 max-w-[1320px] px-5 md:px-8">
        <Ornament />
        <h2 className="mt-12 font-kufi text-3xl text-ink">تصفّح الصفحات</h2>
        <div className="mask-fade-x -mx-5 mt-8 overflow-x-auto px-5 pb-4 md:-mx-8 md:px-8" data-lenis-prevent-wheel>
          <ul className="flex w-max gap-4">
            {Array.from({ length: Math.min(b.scan.count, 18) }, (_, i) => (
              <li key={i}>
                <Link href={`/kutub/${b.slug}/qiraa/#scan-${i + 1}`} className="group block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/kutub/${b.slug}/t/${String(i + 1).padStart(3, "0")}.webp`}
                    alt={`صفحة ${ar(i + 1)}`}
                    loading="lazy"
                    className="h-56 w-auto rounded-md bg-white shadow-paper ring-1 ring-line transition duration-500 group-hover:-translate-y-2 group-hover:shadow-lift"
                  />
                </Link>
              </li>
            ))}
            <li className="grid place-items-center px-6">
              <Link href={`/kutub/${b.slug}/qiraa/`} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-accent-ink">
                كل الصفحات
                <ArrowLeft className="size-4" />
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
