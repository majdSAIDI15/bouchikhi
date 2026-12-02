import Link from "next/link";
import { Eye, Play } from "lucide-react";
import { GlowCard } from "@/components/ui/motion";
import { ar, arDuration, arViews, arYear } from "@/lib/arabic";
import { videoThumb } from "@/lib/thumbs";

export type VideoCardData = {
  id: string;
  title: string;
  date: string;
  duration: number;
  views: number;
  seriesTitle?: string | null;
  part?: number | null;
  themeTitle?: string;
};

export default function VideoCard({ v, size = "md", priority = false }: { v: VideoCardData; size?: "md" | "lg"; priority?: boolean }) {
  return (
    <GlowCard className="h-full rounded-2xl">
      <Link href={`/muhadarat/${v.id}/`} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-line transition duration-500 hover:-translate-y-1 hover:shadow-lift">
        <div className="relative aspect-video overflow-hidden bg-deep">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={videoThumb(v.id)}
            alt="مشهد من التسجيل"
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full scale-[1.34] object-cover [filter:grayscale(.45)_sepia(.28)_contrast(1.05)_brightness(.92)] transition duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.42] group-hover:[filter:none]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-deep/70 via-transparent to-transparent" />
          <span className="absolute bottom-3 left-3 rounded-lg bg-deep/80 px-2 py-0.5 text-xs text-deep-ink backdrop-blur-sm num" dir="ltr">
            {arDuration(v.duration)}
          </span>
          {v.part && (
            <span className="absolute top-3 right-3 rounded-full bg-gold-2 px-2.5 py-0.5 text-xs text-deep">الحلقة {ar(v.part)}</span>
          )}
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 scale-75 place-items-center rounded-full bg-paper/90 text-deep opacity-0 shadow-lift backdrop-blur transition duration-500 ease-[var(--ease-out-expo)] group-hover:scale-100 group-hover:opacity-100">
              <Play className="size-5 translate-x-[-1px] fill-current" />
            </span>
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          {(v.seriesTitle || v.themeTitle) && <p className="line-clamp-1 text-xs text-gold">{v.seriesTitle ?? v.themeTitle}</p>}
          <h3 className={`line-clamp-2 card-title leading-snug text-ink ${size === "lg" ? "text-2xl" : "text-xl"}`}>{v.title}</h3>
          <p className="mt-auto flex items-center gap-3 pt-2 text-xs text-ink-3">
            <span>{arYear(v.date)}</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3.5" />
              {arViews(v.views)}
            </span>
          </p>
        </div>
      </Link>
    </GlowCard>
  );
}
