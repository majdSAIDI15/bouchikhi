import Link from "next/link";
import { ArrowLeft, BookOpen, FileText, Film } from "lucide-react";
import Hero from "@/components/home/Hero";
import SeriesScroller from "@/components/home/SeriesScroller";
import BookShelf from "@/components/home/BookShelf";
import ResumeBlock from "@/components/home/ResumeBlock";
import AskTeaser from "@/components/home/AskTeaser";
import VideoCard from "@/components/videos/VideoCard";
import { PageShell, SectionTitle } from "@/components/ui/Page";
import { Counter, GlowCard, Reveal } from "@/components/ui/motion";
import { Ornament, ZelligePattern } from "@/components/ui/Zellige";
import { articles, bio, books, getTheme, paths, quotes, series, SOURCES, totals, videos } from "@/lib/content";
import { quoteHref, resolvePathItem, videoCardData } from "@/lib/links";
import { ar, arDate } from "@/lib/arabic";

const KIND_ICON = { video: Film, article: FileText, book: BookOpen } as const;

export default function Home() {
  const heroQuotes = quotes.map((q) => ({ text: q.text, label: q.label, href: quoteHref(q) }));
  const words = articles.reduce((s, a) => s + a.words, 0);

  const seriesCards = series
    .filter((s) => s.ids.length >= 2)
    .map((s) => {
      const vids = s.ids.map((id) => videos.find((v) => v.id === id)!).filter(Boolean);
      return {
        slug: s.slug,
        title: s.title,
        subtitle: s.subtitle,
        theme: getTheme(s.theme)?.title ?? "",
        count: vids.length,
        seconds: vids.reduce((t, v) => t + v.duration, 0),
        thumbs: vids.slice(0, 3).map((v) => v.id),
      };
    })
    .sort((a, b) => b.count - a.count);

  const latest = [...videos].sort((a, b) => b.date.localeCompare(a.date)).filter((v) => v.duration > 600).slice(0, 3);
  const popular = [...videos].sort((a, b) => b.views - a.views).slice(0, 3);

  const shelf = books.map((b) => ({
    slug: b.slug,
    title: b.title,
    kind: b.kind,
    coverStyle: b.coverStyle,
    accent: b.accent,
    hasBack: b.scan.hasBack,
    series: b.series,
    year: b.year,
    pages: b.scan.count,
  }));

  const recent = articles.filter((a) => a.dateReliable && a.date).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const [lead, ...others] = recent;

  const stats = [
    { value: totals.videos, label: "محاضرة ودرسًا", sub: `نحو ${ar(totals.hours)} ساعة` },
    { value: totals.books, label: "كتب ورسائل", sub: `${ar(totals.pages)} صفحة ممسوحة` },
    { value: totals.articles, label: "مقالة", sub: "المحجة وحراء" },
    { value: 300, label: "رسالة جامعية", sub: "أشرف على نحوها" },
  ];

  return (
    <PageShell>
      <Hero quotes={heroQuotes} words={words} />

      {/* Chiffres */}
      <section className="border-y border-line bg-paper-2/50">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 divide-line px-5 md:px-8 lg:grid-cols-4 lg:divide-x lg:divide-x-reverse">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="py-10 text-center lg:py-12">
              <p className="font-kufi text-5xl text-ink md:text-6xl">
                <Counter value={s.value} />
              </p>
              <p className="mt-2 text-ink-2">{s.label}</p>
              <p className="mt-1 text-xs text-ink-3">{s.sub}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <ResumeBlock />

      {/* Parcours thématiques */}
      <section id="parcours" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 pt-24 md:px-8 md:pt-32">
        <Reveal>
          <SectionTitle eyebrow="مسارات قرائية" title="من أين أبدأ؟" />
          <p className="mt-4 max-w-2xl font-read text-xl leading-10 text-ink-2">
            مسارات مرتّبة تجمع المحاضرة والمقالة وفصل الكتاب حول موضوع واحد، لتتدرّج فيه خطوةً خطوة.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {paths.map((p, pi) => {
            const items = p.items.map(resolvePathItem).filter(Boolean);
            return (
              <Reveal key={p.slug} delay={pi * 0.06}>
                <GlowCard className="h-full rounded-[26px]">
                  <article className="group/path h-full rounded-[26px] bg-card p-7 shadow-paper ring-1 ring-line md:p-9">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-kufi text-3xl text-ink">{p.title}</h3>
                        <p className="mt-2 text-ink-2">{p.intro}</p>
                      </div>
                      <span className="font-kufi text-5xl text-gold/35 num">{ar(String(pi + 1).padStart(2, "0"))}</span>
                    </div>
                    <ol className="relative mt-8 space-y-1">
                      <span aria-hidden className="absolute bottom-4 top-4 start-[19px] w-px bg-line-2" />
                      <span aria-hidden className="absolute top-4 start-[19px] h-0 w-px bg-gold transition-[height] duration-[1.4s] ease-[var(--ease-out-expo)] group-hover/path:h-[calc(100%-2rem)]" />
                      {items.map((it, i) => {
                        const Icon = KIND_ICON[it!.kind];
                        return (
                          <li key={i}>
                            <Link href={it!.href} className="group relative flex items-center gap-4 rounded-xl py-2 pe-2 transition hover:bg-paper-2/70">
                              <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-paper-2 text-ink-2 ring-1 ring-line transition group-hover:bg-accent group-hover:text-accent-ink">
                                <Icon className="size-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="line-clamp-1 text-ink">{it!.title}</span>
                                <span className="line-clamp-1 text-xs text-ink-3">{it!.sub}</span>
                              </span>
                              <ArrowLeft className="ms-auto size-4 shrink-0 text-gold opacity-0 transition group-hover:-translate-x-1 group-hover:opacity-100" />
                            </Link>
                          </li>
                        );
                      })}
                    </ol>
                  </article>
                </GlowCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Bibliothèque */}
      <section className="mx-auto max-w-[1320px] px-5 pt-28 md:px-8 md:pt-36">
        <Reveal>
          <SectionTitle eyebrow="المكتبة" title="الكتب والرسائل" href="/kutub/" linkLabel="كل الكتب" />
        </Reveal>
        <BookShelf books={shelf} />
      </section>

      {/* Séries (défilement horizontal épinglé) */}
      <section className="mt-24 md:mt-32">
        <SeriesScroller items={seriesCards.slice(0, 6)} total={seriesCards.length} />
      </section>

      {/* Dernières conférences */}
      <section className="mx-auto max-w-[1320px] px-5 pt-28 md:px-8 md:pt-32">
        <Reveal>
          <SectionTitle eyebrow="المحاضرات" title="أحدث ما نُشر، والأكثر مشاهدة" href="/muhadarat/" linkLabel={`كل المحاضرات (${ar(totals.videos)})`} />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {latest.map((v, i) => (
            <Reveal key={v.id} delay={i * 0.06}>
              <VideoCard v={videoCardData(v)} />
            </Reveal>
          ))}
        </div>
        <Ornament className="my-12" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {popular.map((v, i) => (
            <Reveal key={v.id} delay={i * 0.06}>
              <VideoCard v={videoCardData(v)} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Article récent */}
      {lead && (
        <section className="mx-auto max-w-[1320px] px-5 pt-28 md:px-8 md:pt-36">
          <Reveal>
            <SectionTitle eyebrow="المقالات" title="من آخر ما كتب" href="/maqalat/" linkLabel={`كل المقالات (${ar(totals.articles)})`} />
          </Reveal>
          <div className="mt-12 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <Reveal>
              <Link href={`/maqalat/${lead.slug}/`} className="group relative block h-full overflow-hidden rounded-[28px] bg-deep p-8 text-deep-ink md:p-12">
                <ZelligePattern id="lead-z" className="absolute inset-0 text-gold-2 transition-transform duration-[2s] ease-[var(--ease-out-expo)] group-hover:scale-110" size={60} opacity={0.12} />
                <div className="relative flex h-full flex-col">
                  <p className="text-sm text-gold-2">
                    {SOURCES[lead.source].name} · {arDate(lead.date)}
                  </p>
                  <h3 className="mt-5 font-kufi text-4xl leading-tight md:text-5xl">{lead.title}</h3>
                  <p className="mt-6 max-w-xl font-read text-xl leading-10 text-deep-ink/80">{lead.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-10 text-gold-2">
                    اقرأ المقالة · {ar(lead.minutes)} دقائق
                    <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
            <div className="grid gap-4">
              {others.slice(0, 3).map((a, i) => (
                <Reveal key={a.slug} delay={i * 0.07}>
                  <Link href={`/maqalat/${a.slug}/`} className="group flex h-full flex-col rounded-[22px] bg-card p-6 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-paper">
                    <p className="text-xs text-gold">
                      {SOURCES[a.source].name} · {arDate(a.date)}
                    </p>
                    <h3 className="mt-2 font-kufi text-xl leading-snug text-ink group-hover:text-accent">{a.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink-3">{a.excerpt}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Biographie */}
      <section className="mx-auto max-w-[1320px] px-5 pt-28 md:px-8 md:pt-36">
        <div className="grid items-center gap-12 rounded-[32px] bg-paper-2/60 p-6 ring-1 ring-line md:p-12 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="relative mx-auto w-full max-w-[460px]">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[24px] bg-deep">
              <ZelligePattern id="bio-z" className="absolute inset-0 text-gold-2" size={40} opacity={0.14} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/brown-open-ink.webp" alt="الدكتور الشاهد البوشيخي يحاضر" loading="lazy" className="absolute inset-x-0 bottom-0 h-[92%] w-full object-cover object-top" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="flex items-center gap-3 text-sm text-gold">
              <span className="h-px w-8 bg-gold/60" />
              السيرة
            </p>
            <h2 className="mt-3 font-kufi text-4xl leading-tight text-ink md:text-5xl">{bio.fullName}</h2>
            <p className="mt-5 font-read text-xl leading-10 text-ink-2">{ar(bio.narrative[0])}</p>
            <ol className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [1945, "الميلاد"],
                [1990, "دكتوراه الدولة"],
                [1993, "معهد الدراسات المصطلحية"],
                [2007, "مؤسسة مبدع"],
              ].map(([y, l]) => (
                <li key={y} className="rounded-2xl bg-card p-4 ring-1 ring-line">
                  <p className="font-kufi text-2xl text-gold num">{ar(y)}</p>
                  <p className="mt-1 text-sm text-ink-2">{l}</p>
                </li>
              ))}
            </ol>
            <Link href="/sira/" className="group mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-accent-ink transition hover:bg-accent-2">
              السيرة والمسار كاملًا
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-5 pt-28 md:px-8 md:pt-36">
        <AskTeaser />
      </div>
    </PageShell>
  );
}
