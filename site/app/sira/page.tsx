import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Landmark, Library } from "lucide-react";
import Timeline from "@/components/bio/Timeline";
import BibExport from "@/components/bio/BibExport";
import { Breadcrumbs, PageShell, SectionTitle } from "@/components/ui/Page";
import { Counter, Reveal, SplitWords } from "@/components/ui/motion";
import { Ornament, Rosette, ZelligePattern } from "@/components/ui/Zellige";
import NameMark from "@/components/ui/NameMark";
import { bio, getBook } from "@/lib/content";
import { ar } from "@/lib/arabic";

export const metadata: Metadata = {
  title: "السيرة",
  description: "سيرة الدكتور الشاهد البوشيخي ومساره العلمي: التكوين، والتدريس، ومعهد الدراسات المصطلحية، والمؤلفات.",
};

type TimelineEntry = (typeof bio.timeline)[number] & { to?: number; photo?: string; books?: string[] };

export default function BioPage() {
  const items = (bio.timeline as TimelineEntry[]).map((t) => ({
    year: t.year,
    to: t.to,
    title: t.title,
    text: ar(t.text),
    kind: t.kind as "life" | "study" | "work" | "book",
    photo: t.photo,
    books: (t.books ?? []).map((s) => ({ slug: s, title: getBook(s)?.title ?? s })),
  }));
  const all = bio.bibliography.flatMap((g) => g.items);
  const facts = [
    ["الاسم", bio.fullName],
    ["الميلاد", bio.born],
    ["الدرجة العلمية", bio.degree],
    ["الرتبة", bio.rank],
    ["التخصص الدقيق", bio.speciality],
    ["التخصص العام", bio.field],
  ];

  return (
    <PageShell>
      <section className="relative isolate overflow-hidden pt-28 md:pt-36">
        <ZelligePattern id="sira-z" className="absolute inset-0 -z-10 text-ink [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" size={70} opacity={0.08} />
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <Breadcrumbs items={[{ label: "السيرة" }]} />
          <div className="mt-10 grid items-end gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="flex items-center gap-3 text-sm text-gold">
                <span className="h-px w-10 bg-gold/60" />
                السيرة والمسار
              </p>
              <h1 className="mt-5">
                <span className="sr-only">الشاهد البوشيخي</span>
                <NameMark className="h-auto w-full max-w-[560px] fill-ink" />
              </h1>
              <p className="mt-8 max-w-2xl font-read text-2xl leading-[2.1] text-ink-2">
                <SplitWords text="من كُتّاب الحريشة وجامع القرويين إلى معهد الدراسات المصطلحية: مسار عالمٍ جعل «المصطلح» مفتاحًا لفهم القرآن والتراث." stagger={0.03} />
              </p>
              <dl className="mt-10 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {facts.map(([k, v]) => (
                  <div key={k} className="border-b border-line pb-3">
                    <dt className="text-xs text-ink-3">{k}</dt>
                    <dd className="mt-1 text-ink">{ar(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Reveal className="relative mx-auto w-full max-w-[420px]">
              <div className="absolute -inset-4 rounded-t-[999px] border border-gold/40" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] bg-deep">
                <Rosette className="absolute left-1/2 top-[34%] w-[120%] -translate-x-1/2 -translate-y-1/2 text-gold-2/25 animate-spin-slow" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/photos/recent-ink.webp" alt="الدكتور الشاهد البوشيخي" className="absolute inset-x-0 bottom-0 h-[86%] w-full object-cover object-top" />
                <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-deep to-transparent" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-[860px] px-5 md:px-8">
        <Ornament />
        <div className="mt-12 space-y-7 font-read text-[1.32rem] leading-[2.15] text-ink-2">
          {bio.narrative.map((p, i) => (
            <Reveal key={i} delay={0.04}>
              <p className={i === 0 ? "text-ink" : ""}>{ar(p)}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-sm text-ink-3">
          اعتمد هذا التعريف على السيرة الذاتية المختصرة الصادرة عن مؤسسة «مبدع»، وعلى ظهر غلاف «شروط الانتفاع بالقرآن الكريم» (2001). ويبقى خاضعًا لمراجعة محيط الدكتور البوشيخي.
        </p>
      </section>

      <section className="mx-auto mt-20 max-w-[1320px] px-5 md:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {bio.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.07} className="rounded-[22px] bg-card p-6 text-center ring-1 ring-line">
              <p className="font-kufi text-5xl text-ink">
                {s.prefix && <span className="text-2xl text-ink-3">{s.prefix} </span>}
                <Counter value={s.value} plain={"plain" in s && !!s.plain} />
              </p>
              <p className="mt-2 text-sm text-ink-2">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-28 px-5 md:px-8">
        <div className="mx-auto max-w-[1320px]">
          <SectionTitle eyebrow="الخط الزمني" title="محطات المسار" />
        </div>
        <div className="mt-16">
          <Timeline items={items} />
        </div>
      </section>

      <section className="mx-auto mt-28 max-w-[1320px] px-5 md:px-8">
        <SectionTitle eyebrow="المسؤوليات" title="العضويات والمسؤوليات العلمية" />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bio.roles.map((r, i) => (
            <Reveal as="li" key={r.title} delay={(i % 3) * 0.06} className="flex gap-4 rounded-[20px] bg-card p-5 ring-1 ring-line">
              <Landmark className="mt-1 size-5 shrink-0 text-gold" />
              <span>
                <span className="block text-ink">{r.title}</span>
                {r.when && <span className="mt-1 block text-sm text-ink-3">{ar(r.when)}</span>}
              </span>
            </Reveal>
          ))}
        </ul>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {bio.projects.map((p) => (
            <Reveal key={p.title} className="relative overflow-hidden rounded-[24px] bg-deep p-7 text-deep-ink">
              <ZelligePattern id={`pj-${p.title.length}`} className="absolute inset-0 text-gold-2" size={48} opacity={0.12} />
              <p className="relative text-sm text-gold-2">مشروع علمي</p>
              <h3 className="relative mt-2 font-kufi text-2xl">{p.title}</h3>
              <p className="relative mt-2 text-deep-ink/75">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="bibliography" className="mx-auto mt-28 max-w-[1100px] scroll-mt-24 px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle eyebrow="الببليوغرافيا" title="المؤلفات" />
          <BibExport items={all.map((x) => ({ title: x.title, pub: x.pub, year: x.year }))} />
        </div>
        <div className="mt-10 space-y-10">
          {bio.bibliography.map((g) => (
            <div key={g.group}>
              <h3 className="flex items-center gap-2 font-kufi text-xl text-gold">
                <Library className="size-5" /> {g.group}
              </h3>
              <ol className="mt-4 divide-y divide-line rounded-[22px] bg-card px-5 ring-1 ring-line">
                {g.items.map((it, i) => (
                  <li key={i} className="flex items-baseline gap-4 py-4">
                    <span className="w-12 shrink-0 font-kufi text-gold num">{it.year ? ar(it.year) : "—"}</span>
                    <span className="flex-1">
                      {"slug" in it && it.slug ? (
                        <Link href={`/kutub/${it.slug}/`} className="ink-link text-ink">
                          {it.title}
                        </Link>
                      ) : (
                        <span className="text-ink">{it.title}</span>
                      )}
                      <span className="mt-0.5 block text-sm text-ink-3">{ar(it.pub)}</span>
                    </span>
                    {"slug" in it && it.slug && <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs text-gold">على المنصة</span>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-[20px] bg-paper-2/60 p-5 text-sm text-ink-3 ring-1 ring-line">
          <p className="text-ink-2">المصادر</p>
          <ul className="mt-2 space-y-1">
            {bio.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target={s.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="ink-link inline-flex items-center gap-1 text-link">
                  {s.label}
                  {s.url.startsWith("http") && <ExternalLink className="size-3.5" />}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
