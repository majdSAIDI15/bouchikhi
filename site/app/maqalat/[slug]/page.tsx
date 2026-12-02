import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ExternalLink, FileText, Film, Newspaper } from "lucide-react";
import ArticleReader from "@/components/articles/ArticleReader";
import CiteButton from "@/components/ui/CiteButton";
import { Breadcrumbs, PageShell } from "@/components/ui/Page";
import { Ornament } from "@/components/ui/Zellige";
import { articles, getArticle, SOURCES, videos, type Article } from "@/lib/content";
import { ar, arDate, arYear, normalizeArabic, stripPrefix } from "@/lib/arabic";

export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/maqalat/[slug]">): Promise<Metadata> {
  const a = getArticle((await params).slug);
  return a ? { title: a.title, description: a.excerpt } : {};
}

const STOP = new Set(["في", "من", "الي", "على", "علي", "عن", "مع", "بين", "نظرات", "الكريم", "القران", "الحلقه", "كلمه", "الامين", "العام", "خلاصه", "نصوص", "ودروس", "دروس", "سوره"]);
const kw = (s: string) =>
  new Set(
    normalizeArabic(s)
      .split(/[^\p{L}]+/u)
      .filter((w) => w.length > 2 && !STOP.has(w))
      .map(stripPrefix),
  );
function overlap(a: Set<string>, b: Set<string>) {
  let s = 0;
  a.forEach((w) => b.has(w) && (s += w.length > 4 ? 2 : 1));
  return s;
}

const plain = (h: string) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();

function citation(a: Article) {
  const src = SOURCES[a.source].name;
  return `البوشيخي، الشاهد. «${a.title}». ${src}${a.issue ? `، العدد ${ar(a.issue)}` : ""}${a.date && a.dateReliable ? `، ${arDate(a.date)}` : ""}`;
}

export default async function ArticlePage({ params }: PageProps<"/maqalat/[slug]">) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const src = SOURCES[a.source];
  const headings = a.blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.t === "h").map(({ b, i }) => ({ id: `p-${i + 1}`, text: plain(b.h) }));
  const notes = a.blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.t === "n");

  const k = kw(a.title);
  const seriesParts = a.series ? articles.filter((x) => x.series && x.series.title === a.series!.title && x.source === a.source).sort((x, y) => x.series!.part - y.series!.part) : [];
  const similar = articles
    .filter((x) => x.slug !== a.slug && !seriesParts.includes(x))
    .map((x) => ({ x, s: overlap(k, kw(x.title)) }))
    .filter((r) => r.s >= 2)
    .sort((p, q) => q.s - p.s)
    .slice(0, 3)
    .map((r) => r.x);
  const relVideos = videos
    .map((v) => ({ v, s: overlap(k, kw(v.title)) }))
    .filter((r) => r.s >= 2)
    .sort((p, q) => q.s - p.s || q.v.views - p.v.views)
    .slice(0, 3)
    .map((r) => r.v);
  const also = (a.alsoIn ?? []).map(getArticle).filter(Boolean) as Article[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    author: { "@type": "Person", name: "الشاهد البوشيخي" },
    inLanguage: "ar",
    datePublished: a.dateReliable ? a.date : undefined,
    publisher: { "@type": "Organization", name: src.name },
    wordCount: a.words,
    isBasedOn: a.url,
  };

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="mx-auto max-w-[1000px] px-5 pb-12 pt-28 text-center md:px-8 md:pt-36">
        <div className="flex justify-center">
          <Breadcrumbs items={[{ href: "/maqalat/", label: "المقالات" }, { label: a.title }]} />
        </div>
        <p className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
          <span className="inline-flex items-center gap-1.5 text-gold">
            <Newspaper className="size-4" />
            {src.name}
          </span>
          {a.issue && <span className="text-ink-3">العدد {ar(a.issue)}</span>}
          {a.date && a.dateReliable && <span className="text-ink-3">{arDate(a.date)}</span>}
          {a.series && <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-gold">الحلقة {ar(a.series.part)}</span>}
        </p>
        <h1 className="mx-auto mt-5 max-w-4xl text-balance font-kufi text-4xl leading-[1.3] text-ink md:text-6xl">{a.title}</h1>
        <p className="mt-5 text-xl text-ink-3">أ.د. الشاهد البوشيخي</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4 text-gold" /> {ar(a.minutes)} دقائق قراءة · {ar(a.words.toLocaleString("en-US"))} كلمة
          </span>
          <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 ring-1 ring-line transition hover:text-ink">
            المصدر الأصلي <ExternalLink className="size-3.5" />
          </a>
          <CiteButton compact citation={{ text: `${citation(a)}.`, path: `/maqalat/${a.slug}/` }} />
        </div>
        <Ornament className="mx-auto mt-12 max-w-sm" />
      </header>

      <ArticleReader slug={a.slug} title={a.title} citeBase={citation(a)} headings={headings}>
        <article className="prose-ar">
          {a.blocks.map((b, i) => {
            const id = `p-${i + 1}`;
            if (b.t === "n") return null;
            if (b.t === "h")
              return (
                <h2 key={i} id={id} data-n={i + 1} data-h="1" className="para mb-5 mt-12 font-kufi text-[1.6em] leading-snug text-ink first:mt-0" style={{ fontSize: "calc(var(--read-size) * 1.12)" }} dangerouslySetInnerHTML={{ __html: b.h }} />
              );
            if (b.t === "q")
              return (
                <blockquote key={i} id={id} data-n={i + 1} className="para my-6 border-s-2 border-gold/60 bg-paper-2/50 py-3 ps-6 pe-4 text-ink-2" dangerouslySetInnerHTML={{ __html: b.h }} />
              );
            if (b.t === "li")
              return (
                <p key={i} id={id} data-n={i + 1} className="para relative ps-6 before:absolute before:start-1 before:top-[0.95em] before:size-1.5 before:rounded-full before:bg-gold" dangerouslySetInnerHTML={{ __html: b.h }} />
              );
            return <p key={i} id={id} data-n={i + 1} className="para" dangerouslySetInnerHTML={{ __html: b.h }} />;
          })}
          {notes.length > 0 && (
            <section className="mt-12 border-t border-line pt-6 text-[0.82em] leading-[1.9] text-ink-2">
              {notes.map(({ b, i }) => (
                <p key={i} id={`p-${i + 1}`} data-n={i + 1} className="para mb-2" dangerouslySetInnerHTML={{ __html: b.h }} />
              ))}
            </section>
          )}
        </article>
      </ArticleReader>

      <div className="mx-auto mt-16 max-w-[52rem] px-5 md:px-8">
        <div className="rounded-[28px] bg-card p-6 ring-1 ring-line md:p-8">
          <p className="text-xs text-ink-3">مصدر النص</p>
          <p className="mt-2 text-ink-2">
            نُشرت هذه المقالة في <strong className="text-ink">{src.name}</strong>
            {a.issue ? `، العدد ${ar(a.issue)}` : ""}
            {a.date && a.dateReliable ? ` (${arDate(a.date)})` : a.date ? `، وأُدرجت على موقعها سنة ${arYear(a.date)}` : ""}. النص منقول كما ورد في المصدر، مع تمييز الآيات القرآنية بخطها.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={a.url} target="_blank" rel="noreferrer" className="ink-link inline-flex items-center gap-1.5 text-link" dir="ltr">
              {src.site}
              <ExternalLink className="size-3.5" />
            </a>
            {also.map((x) => (
              <Link key={x.slug} href={`/maqalat/${x.slug}/`} className="rounded-full bg-gold-soft px-3 py-1 text-sm text-gold">
                منشورة أيضًا في {SOURCES[x.source].name}
              </Link>
            ))}
          </div>
        </div>

        {seriesParts.length > 1 && (
          <section className="mt-12">
            <h2 className="card-title text-2xl text-ink">حلقات «{a.series!.title}»</h2>
            <ol className="mt-5 space-y-2">
              {seriesParts.map((x) => (
                <li key={x.slug}>
                  <Link
                    href={`/maqalat/${x.slug}/`}
                    aria-current={x.slug === a.slug ? "page" : undefined}
                    className={`flex items-center gap-4 rounded-2xl p-4 ring-1 transition ${x.slug === a.slug ? "bg-accent text-accent-ink ring-accent" : "bg-card ring-line hover:ring-gold/50"}`}
                  >
                    <span className="card-title text-xl num">{ar(x.series!.part)}</span>
                    <span className="line-clamp-1">{x.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        {(similar.length > 0 || relVideos.length > 0) && (
          <section className="mt-14">
            <h2 className="card-title text-2xl text-ink">في الموضوع نفسه</h2>
            <ul className="mt-5 grid gap-3">
              {similar.map((x) => (
                <li key={x.slug}>
                  <Link href={`/maqalat/${x.slug}/`} className="group flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-line transition hover:ring-gold/50">
                    <FileText className="size-5 shrink-0 text-gold" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 text-ink">{x.title}</span>
                      <span className="text-xs text-ink-3">
                        {SOURCES[x.source].name}
                        {x.issue ? ` · العدد ${ar(x.issue)}` : ""}
                      </span>
                    </span>
                    <ArrowLeft className="size-4 text-ink-3 transition group-hover:-translate-x-1" />
                  </Link>
                </li>
              ))}
              {relVideos.map((v) => (
                <li key={v.id}>
                  <Link href={`/muhadarat/${v.id}/`} className="group flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-line transition hover:ring-gold/50">
                    <Film className="size-5 shrink-0 text-gold" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 text-ink">{v.title}</span>
                      <span className="text-xs text-ink-3">محاضرة · {arYear(v.date)}</span>
                    </span>
                    <ArrowLeft className="size-4 text-ink-3 transition group-hover:-translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </PageShell>
  );
}
