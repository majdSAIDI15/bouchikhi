import type { Metadata } from "next";
import ArticleList from "@/components/articles/ArticleList";
import { PageHero, PageShell } from "@/components/ui/Page";
import { articles, SOURCES } from "@/lib/content";
import { ar } from "@/lib/arabic";

export const metadata: Metadata = {
  title: "المقالات",
  description: "مقالات الدكتور الشاهد البوشيخي المنشورة في جريدة المحجة ومجلة حراء، بنصوصها الكاملة.",
};

export default function ArticlesPage() {
  const rows = articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    source: a.source,
    sourceName: SOURCES[a.source].name,
    date: a.date,
    dateReliable: a.dateReliable,
    issue: a.issue,
    category: a.category,
    excerpt: a.excerpt,
    minutes: a.minutes,
    series: a.series,
  }));
  const mahajja = articles.filter((a) => a.source === "mahajja").length;
  const words = articles.reduce((s, a) => s + a.words, 0);
  return (
    <PageShell>
      <PageHero
        id="art-z"
        eyebrow="المقالات"
        title="المقالات"
        lead={`${ar(articles.length)} مقالة بنصوصها الكاملة (نحو ${ar(Math.round(words / 1000))} ألف كلمة): ${ar(mahajja)} من جريدة «المحجة» و${ar(articles.length - mahajja)} من مجلة «حراء»، مع رقم العدد ورابط المصدر الأصلي لكل مقالة.`}
        crumbs={[{ label: "المقالات" }]}
      />
      <ArticleList items={rows} />
    </PageShell>
  );
}
