import type { Metadata } from "next";
import SearchPage from "@/components/search/SearchPage";
import { PageHero, PageShell } from "@/components/ui/Page";

export const metadata: Metadata = { title: "البحث" };

export default function Search() {
  return (
    <PageShell>
      <PageHero
        id="search-z"
        eyebrow="البحث"
        title="ابحث في الأعمال"
        lead="بحث فوري في عناوين الكتب وفهارسها، وفي المحاضرات، وفي النصوص الكاملة للمقالات فقرةً فقرة. كل نتيجة تفتح الموضع نفسه."
        crumbs={[{ label: "البحث" }]}
      />
      <SearchPage />
    </PageShell>
  );
}
