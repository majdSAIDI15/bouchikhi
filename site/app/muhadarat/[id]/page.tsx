import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, ExternalLink, Eye, FileText, Layers } from "lucide-react";
import VideoPlayer from "@/components/videos/VideoPlayer";
import VideoCard from "@/components/videos/VideoCard";
import { Breadcrumbs, PageShell } from "@/components/ui/Page";
import { Reveal } from "@/components/ui/motion";
import { articles, books, getSeries, getTheme, getVideo, seriesVideos, SOURCES, videos } from "@/lib/content";
import { videoCardData } from "@/lib/links";
import { ar, arDate, arDuration, arDurationWords, normalizeArabic, plural, stripPrefix } from "@/lib/arabic";
import { videoThumb } from "@/lib/thumbs";

export const dynamicParams = false;
export function generateStaticParams() {
  return videos.map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: PageProps<"/muhadarat/[id]">): Promise<Metadata> {
  const v = getVideo((await params).id);
  return v ? { title: v.title, description: `محاضرة للدكتور الشاهد البوشيخي (${arDate(v.date)}).` } : {};
}

const STOP = new Set(["في", "من", "الي", "على", "علي", "عن", "مع", "بين", "نظرات", "الكريم", "القران", "قران", "الدكتور", "الشاهد", "البوشيخي", "الجزء", "الحلقه", "الدرس", "محاضره", "سوره"]);
function keywords(s: string) {
  return new Set(
    normalizeArabic(s)
      .split(/[^\p{L}]+/u)
      .filter((w) => w.length > 2 && !STOP.has(w))
      .map(stripPrefix),
  );
}

export default async function VideoPage({ params }: PageProps<"/muhadarat/[id]">) {
  const v = getVideo((await params).id);
  if (!v) notFound();
  const s = getSeries(v.series);
  const theme = getTheme(v.theme);
  const list = s ? seriesVideos(s.slug) : [];
  const pos = list.findIndex((x) => x.id === v.id);
  const prev = pos > 0 ? list[pos - 1] : null;
  const next = pos >= 0 && pos < list.length - 1 ? list[pos + 1] : null;

  const kw = keywords(v.title);
  const relatedArticles = articles
    .map((a) => {
      const k = keywords(a.title);
      let score = 0;
      kw.forEach((w) => k.has(w) && (score += w.length > 4 ? 2 : 1));
      return { a, score };
    })
    .filter((x) => x.score >= 2)
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((x) => x.a);
  const relatedBooks = books.filter((b) => b.relatedVideos.includes(v.id));
  const sameTheme = videos.filter((x) => x.theme === v.theme && x.id !== v.id && (!s || x.series !== s.slug)).sort((a, b) => b.views - a.views).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: `محاضرة للدكتور الشاهد البوشيخي${s ? ` ضمن «${s.title}»` : ""}.`,
    thumbnailUrl: videoThumb(v.id),
    uploadDate: v.date,
    duration: `PT${Math.floor(v.duration / 60)}M${v.duration % 60}S`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
    inLanguage: "ar",
  };

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-[1320px] px-5 pt-28 md:px-8 md:pt-32">
        <Breadcrumbs items={[{ href: "/muhadarat/", label: "المحاضرات" }, ...(s ? [{ href: `/muhadarat/?series=${s.slug}`, label: s.title }] : []), { label: v.title }]} />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div>
            <VideoPlayer id={v.id} title={v.title} duration={v.duration} date={v.date} seriesTitle={s?.title} />
            <div className="mt-8">
              {s && (
                <p className="text-sm text-gold">
                  {s.title}
                  {v.part ? ` · الحلقة ${ar(v.part)} من ${ar(list.length)}` : ""}
                </p>
              )}
              <h1 className="mt-2 text-balance font-kufi text-4xl leading-tight text-ink md:text-5xl">{v.title}</h1>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-3">
                <li className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4 text-gold" /> نُشرت {arDate(v.date)}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Clock className="size-4 text-gold" /> {arDurationWords(v.duration)}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Eye className="size-4 text-gold" /> {ar(v.views.toLocaleString("en-US"))} مشاهدة
                </li>
                {theme && (
                  <li>
                    <Link href={`/muhadarat/?theme=${theme.slug}`} className="rounded-full bg-gold-soft px-3 py-1 text-gold hover:bg-gold/25">
                      {theme.title}
                    </Link>
                  </li>
                )}
              </ul>
              {s?.intro && (
                <div className="mt-8 rounded-2xl bg-card p-6 ring-1 ring-line">
                  <p className="text-xs text-ink-3">عن السلسلة · تعريف تحريري</p>
                  <p className="mt-2 font-read text-xl leading-9 text-ink-2">{s.intro}</p>
                </div>
              )}
              <p className="mt-6 text-sm text-ink-3">
                العنوان على يوتيوب: «{v.ytTitle}» ·{" "}
                <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" className="ink-link inline-flex items-center gap-1 text-link">
                  مشاهدة على يوتيوب <ExternalLink className="size-3.5" />
                </a>
              </p>
            </div>

            {(prev || next) && (
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {prev ? (
                  <Link href={`/muhadarat/${prev.id}/`} className="group flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-line transition hover:ring-gold/50">
                    <ArrowRight className="size-5 shrink-0 text-gold transition-transform group-hover:translate-x-1" />
                    <span className="min-w-0">
                      <span className="text-xs text-ink-3">الحلقة السابقة</span>
                      <span className="line-clamp-1 text-ink">{prev.title}</span>
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link href={`/muhadarat/${next.id}/`} className="group flex items-center justify-end gap-4 rounded-2xl bg-card p-4 text-end ring-1 ring-line transition hover:ring-gold/50">
                    <span className="min-w-0">
                      <span className="text-xs text-ink-3">الحلقة التالية</span>
                      <span className="line-clamp-1 text-ink">{next.title}</span>
                    </span>
                    <ArrowLeft className="size-5 shrink-0 text-gold transition-transform group-hover:-translate-x-1" />
                  </Link>
                )}
              </div>
            )}

            {(relatedBooks.length > 0 || relatedArticles.length > 0) && (
              <Reveal as="section" className="mt-14">
                <h2 className="card-title text-2xl text-ink">اقرأ في الموضوع نفسه</h2>
                <ul className="mt-5 grid gap-3">
                  {relatedBooks.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/kutub/${b.slug}/`} className="flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-line transition hover:ring-gold/50">
                        <BookOpen className="size-5 text-gold" />
                        <span>
                          <span className="block text-ink">{b.title}</span>
                          <span className="text-xs text-ink-3">
                            {b.kind} · {ar(b.year)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                  {relatedArticles.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/maqalat/${a.slug}/`} className="flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-line transition hover:ring-gold/50">
                        <FileText className="size-5 text-gold" />
                        <span>
                          <span className="block text-ink">{a.title}</span>
                          <span className="text-xs text-ink-3">
                            مقالة · {SOURCES[a.source].name}
                            {a.issue ? ` · العدد ${ar(a.issue)}` : ""}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>

          <aside className="space-y-6">
            {s && (
              <section className="rounded-2xl bg-card p-5 ring-1 ring-line lg:sticky lg:top-24">
                <h2 className="flex items-center gap-2 card-title text-xl text-ink">
                  <Layers className="size-5 text-gold" />
                  {s.title}
                </h2>
                <p className="mt-1 text-xs text-ink-3">
                  {s.subtitle} · {plural(list.length, "تسجيل واحد", "تسجيلان", "تسجيلات", "تسجيلًا")}
                </p>
                <ol className="mt-4 max-h-[60vh] space-y-1 overflow-y-auto pe-1" data-lenis-prevent>
                  {list.map((x, i) => {
                    const active = x.id === v.id;
                    return (
                      <li key={x.id}>
                        <Link
                          href={`/muhadarat/${x.id}/`}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center gap-3 rounded-lg p-2 transition ${active ? "bg-accent text-accent-ink" : "hover:bg-paper-2"}`}
                        >
                          <span className={`w-6 shrink-0 text-center card-title text-sm num ${active ? "" : "text-gold"}`}>{ar(x.part ?? i + 1)}</span>
                          <span className="min-w-0 flex-1">
                            <span className={`line-clamp-1 text-sm ${active ? "" : "text-ink"}`}>{x.title}</span>
                            <span className={`text-xs num ${active ? "opacity-80" : "text-ink-3"}`}>{arDuration(x.duration)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}
          </aside>
        </div>

        {sameTheme.length > 0 && (
          <section className="mt-20">
            <h2 className="font-kufi text-3xl text-ink">محاضرات أخرى في «{theme?.title}»</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sameTheme.map((x) => (
                <VideoCard key={x.id} v={videoCardData(x)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </PageShell>
  );
}
