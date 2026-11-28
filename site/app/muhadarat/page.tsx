import type { Metadata } from "next";
import VideoCatalog from "@/components/videos/VideoCatalog";
import { PageHero, PageShell } from "@/components/ui/Page";
import { series, themes, totals, videos } from "@/lib/content";
import { videoCardData } from "@/lib/links";
import { ar } from "@/lib/arabic";

export const metadata: Metadata = {
  title: "المحاضرات",
  description: "محاضرات الدكتور الشاهد البوشيخي ودروسه المسجلة، مرتبة في سلاسل ومحاور.",
};

export default function LecturesPage() {
  const data = videos.map((v) => ({ ...videoCardData(v), series: v.series, theme: v.theme }));
  return (
    <PageShell>
      <PageHero
        id="lect-z"
        eyebrow="المحاضرات"
        title="المحاضرات والدروس"
        lead={`${ar(totals.videos)} تسجيلًا، نحو ${ar(totals.hours)} ساعة، جُمعت من القناة ورُتّبت في ${ar(series.length)} سلسلة و${ar(themes.length)} محاور. يُحمَّل المشغّل عند الطلب فقط، ويُستأنف الاستماع من حيث توقفت.`}
        crumbs={[{ label: "المحاضرات" }]}
      />
      <VideoCatalog videos={data} series={series} themes={themes} />
    </PageShell>
  );
}
