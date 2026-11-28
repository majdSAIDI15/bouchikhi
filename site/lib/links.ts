import { getArticle, getBook, getSeries, getTheme, getVideo, SOURCES, type PathItem, type Quote, type Video } from "./content";
import { ar, arYear } from "./arabic";

export function quoteHref(q: Quote) {
  if (q.source.type === "article") return `/maqalat/${q.source.slug}/#p-${q.source.block + 1}`;
  return q.source.page === "back" ? `/kutub/${q.source.slug}/#back` : `/kutub/${q.source.slug}/qiraa/#page-${q.source.page}`;
}

export type ResolvedItem = { kind: "video" | "article" | "book"; title: string; sub: string; href: string };

export function resolvePathItem(it: PathItem): ResolvedItem | null {
  if (it.type === "video") {
    const v = getVideo(it.ref);
    if (!v) return null;
    const s = getSeries(v.series);
    return { kind: "video", title: v.title, sub: `محاضرة${s ? ` · ${s.title}` : ""} · ${arYear(v.date)}`, href: `/muhadarat/${v.id}/` };
  }
  if (it.type === "article") {
    const a = getArticle(it.ref);
    if (!a) return null;
    return { kind: "article", title: a.title, sub: `مقالة · ${SOURCES[a.source].name}${a.issue ? ` · العدد ${ar(a.issue)}` : ""}`, href: `/maqalat/${a.slug}/` };
  }
  const b = getBook(it.ref);
  if (!b) return null;
  return {
    kind: "book",
    title: it.label ?? b.title,
    sub: `${it.label ? b.title : b.kind}${it.page ? ` · ص ${ar(it.page)}` : ""}`,
    href: it.page ? `/kutub/${b.slug}/qiraa/#page-${it.page}` : `/kutub/${b.slug}/`,
  };
}

export function videoCardData(v: Video) {
  const s = getSeries(v.series);
  return {
    id: v.id,
    title: v.title,
    date: v.date,
    duration: v.duration,
    views: v.views,
    seriesTitle: s?.title ?? null,
    part: v.part,
    themeTitle: getTheme(v.theme)?.title,
  };
}
