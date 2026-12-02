"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Gauge, History, Link2, Play } from "lucide-react";
import CiteButton, { copy } from "@/components/ui/CiteButton";
import { getProgress, saveProgress } from "@/lib/progress";
import { ar, arDuration } from "@/lib/arabic";
import { hasThumbOverride, videoThumb } from "@/lib/thumbs";

const RATES = [0.75, 1, 1.25, 1.5, 2];

export default function VideoPlayer({ id, title, duration, date, seriesTitle }: { id: string; title: string; duration: number; date: string; seriesTitle?: string }) {
  const [playing, setPlaying] = useState(false);
  const [start, setStart] = useState(0);
  const [resume, setResume] = useState<number | null>(null);
  const [rate, setRate] = useState(1);
  const [time, setTime] = useState(0);
  const [hd, setHd] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // Miniature HD seulement si elle existe (les vidéos anciennes n'ont que hqdefault)
  useEffect(() => {
    if (hasThumbOverride(id)) return;
    const img = new Image();
    img.onload = () => img.naturalWidth > 200 && setHd(true);
    img.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  }, [id]);

  useEffect(() => {
    const t = Number(new URLSearchParams(location.search).get("t"));
    if (t > 0) setStart(t);
    const p = getProgress(`video:${id}`);
    if (!t && p && p.type === "video" && p.t > 30 && p.t < duration - 30) setResume(p.t);
  }, [id, duration]);

  // Écoute de l'API IFrame de YouTube (temps courant) pour la reprise et le lien horodaté.
  useEffect(() => {
    if (!playing) return;
    const onMsg = (e: MessageEvent) => {
      if (!String(e.origin).includes("youtube")) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        const ct = data?.info?.currentTime;
        if (typeof ct === "number") setTime(ct);
      } catch {}
    };
    addEventListener("message", onMsg);
    const ping = setInterval(() => {
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*");
    }, 1500);
    return () => {
      removeEventListener("message", onMsg);
      clearInterval(ping);
    };
  }, [playing]);

  useEffect(() => {
    if (!playing || time < 5) return;
    const h = setTimeout(() => saveProgress({ type: "video", key: `video:${id}`, id, title, t: time, duration, at: Date.now() }), 800);
    return () => clearTimeout(h);
  }, [time, playing, id, title, duration]);

  function play(at = start) {
    setStart(at);
    setPlaying(true);
  }

  function setPlaybackRate(r: number) {
    setRate(r);
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "setPlaybackRate", args: [r] }), "*");
  }

  const t = Math.floor(playing ? time : start);
  const stamped = () => `${location.origin}/muhadarat/${id}/${t > 0 ? `?t=${t}` : ""}`;

  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-deep shadow-lift ring-1 ring-line">
        {playing ? (
          <iframe
            ref={frame}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&enablejsapi=1&rel=0&modestbranding=1&hl=ar&start=${Math.floor(start)}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onLoad={() => rate !== 1 && setTimeout(() => setPlaybackRate(rate), 1200)}
          />
        ) : (
          <button type="button" onClick={() => play()} className="group absolute inset-0 h-full w-full" aria-label={`تشغيل: ${title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={videoThumb(id, hd ? "maxres" : "hq")}
              alt=""
              className="absolute inset-0 h-full w-full scale-[1.02] object-cover [filter:grayscale(.35)_sepia(.2)_brightness(.78)] transition duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06] group-hover:[filter:brightness(.85)]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/20 to-transparent" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="relative grid size-24 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-gold-2/30 [animation-duration:2.4s]" />
                <motion.span whileHover={{ scale: 1.08 }} className="relative grid size-24 place-items-center rounded-full bg-paper text-deep shadow-lift">
                  <Play className="size-8 translate-x-[-2px] fill-current" />
                </motion.span>
              </span>
            </span>
            <span className="absolute bottom-5 start-6 text-start text-deep-ink">
              <span className="block text-sm text-gold-2">{seriesTitle ?? "محاضرة"}</span>
              <span className="mt-1 block card-title text-xl md:text-2xl">{title}</span>
            </span>
            <span className="absolute bottom-5 end-6 rounded-lg bg-deep/70 px-2 py-1 text-sm text-deep-ink num" dir="ltr">
              {arDuration(duration)}
            </span>
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {resume !== null && !playing && (
          <button type="button" onClick={() => play(resume)} className="inline-flex items-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm text-ink ring-1 ring-gold/40 transition hover:bg-gold/25">
            <History className="size-4 text-gold" />
            استئناف من {arDuration(resume)}
          </button>
        )}
        <div className="inline-flex items-center gap-1 rounded-full bg-card p-1 ring-1 ring-line">
          <Gauge className="mx-2 size-4 text-gold" aria-hidden />
          {RATES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setPlaybackRate(r)}
              disabled={!playing}
              aria-pressed={rate === r}
              title={playing ? undefined : "شغّل المحاضرة أولًا"}
              className={`rounded-full px-2.5 py-1 text-sm transition num disabled:cursor-not-allowed disabled:opacity-40 ${rate === r ? "bg-accent text-accent-ink" : "text-ink-2 hover:bg-ink/5"}`}
            >
              {ar(String(r).replace(".", "٫"))}×
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => copy(stamped(), t > 0 ? `نُسخ الرابط عند ${arDuration(t)}` : "نُسخ الرابط")}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-2 ring-1 ring-line transition hover:bg-ink/5 hover:text-ink"
        >
          <Link2 className="size-4 text-gold" />
          {t > 0 ? `رابط عند ${arDuration(t)}` : "نسخ الرابط"}
        </button>
        <CiteButton
          compact
          citation={() => ({
            text: `البوشيخي، الشاهد. «${title}». ${seriesTitle ? `${seriesTitle}. ` : ""}محاضرة مسجلة، نُشرت على يوتيوب ${date.slice(0, 4)}م${t > 0 ? `، الدقيقة ${arDuration(t)}` : ""}.`,
            path: `/muhadarat/${id}/${t > 0 ? `?t=${t}` : ""}`,
          })}
        />
      </div>
    </div>
  );
}
