// Accès typé aux contenus JSON (exécuté au build uniquement : composants serveur).
import booksRaw from "@/content/books.json";
import scansRaw from "@/content/scans.json";
import videosRaw from "@/content/videos.json";
import articlesRaw from "@/content/articles.json";
import quotesRaw from "@/content/quotes.json";
import pathsRaw from "@/content/paths.json";
import bioRaw from "@/content/bio.json";
import photosRaw from "@/content/photos.json";

export type TocEntry = { t: string; p: number | null; l: number };
export type Book = {
  slug: string;
  title: string;
  subtitle: string;
  kind: string;
  series: string | null;
  publisher: string | null;
  place: string | null;
  edition: string;
  year: number;
  printedPages: number;
  isbn: string | null;
  credits: string[];
  coverStyle: "scan" | "designed";
  accent: string;
  pageMap: [number, number][];
  scanNote?: string;
  intro: string;
  back: { title: string | null; text: string } | null;
  relatedVideos: string[];
  toc: TocEntry[];
  scan: { count: number; w: number; h: number; hasBack: boolean; pdfBytes: number };
};

export type Theme = { slug: string; title: string; short: string };
export type Series = {
  slug: string;
  title: string;
  subtitle: string;
  theme: string;
  intro: string | null;
  ids: string[];
  book?: string;
};
export type Video = {
  id: string;
  title: string;
  ytTitle: string;
  date: string;
  duration: number;
  views: number;
  series: string | null;
  part: number | null;
  theme: string;
};

export type Block = { t: "p" | "h" | "q" | "li" | "n"; h: string };
export type Article = {
  slug: string;
  source: "hira" | "mahajja";
  url: string;
  title: string;
  date: string | null;
  dateReliable: boolean;
  issue: string | null;
  category: string | null;
  tags: string[];
  series: { title: string; part: number } | null;
  blocks: Block[];
  words: number;
  minutes: number;
  excerpt: string;
  alsoIn?: string[];
  dupes?: string[];
};
export type ArticleMeta = Omit<Article, "blocks">;

export type Quote = {
  text: string;
  label: string;
  source: { type: "article"; slug: string; block: number } | { type: "book"; slug: string; page: "back" | number };
};

export type PathItem = { type: "video" | "article" | "book"; ref: string; page?: number; label?: string };
export type ReadingPath = { slug: string; title: string; intro: string; items: PathItem[] };

const scans = scansRaw as Record<string, Book["scan"]>;
export const books: Book[] = (booksRaw as Omit<Book, "scan">[]).map((b) => ({ ...b, scan: scans[b.slug] }));
export const themes = videosRaw.themes as Theme[];
export const series = videosRaw.series as Series[];
export const videos = videosRaw.videos as Video[];
export const articles = articlesRaw as Article[];
export const quotes = quotesRaw as Quote[];
export const paths = pathsRaw as ReadingPath[];
export const bio = bioRaw;
export const photos = photosRaw as unknown as Record<string, [number, number]>;

export const SOURCES = {
  mahajja: { name: "جريدة المحجة", short: "المحجة", site: "almahajjafes.net" },
  hira: { name: "مجلة حراء", short: "حراء", site: "hiragate.com" },
} as const;

export function getBook(slug: string) {
  return books.find((b) => b.slug === slug);
}
export function getVideo(id: string) {
  return videos.find((v) => v.id === id);
}
export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
export function getSeries(slug: string | null) {
  return slug ? series.find((s) => s.slug === slug) : undefined;
}
export function getTheme(slug: string) {
  return themes.find((t) => t.slug === slug);
}
export function seriesVideos(slug: string) {
  const s = getSeries(slug);
  return s ? (s.ids.map((id) => getVideo(id)).filter(Boolean) as Video[]) : [];
}

/** Méta d'article sans le corps (pour les listes envoyées au client). */
export function articleMeta(a: Article): ArticleMeta {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { blocks, ...rest } = a;
  return rest;
}

/** Page imprimée d'une page de scan (index 0-based). null = non numérotée. */
export function printedPage(book: Pick<Book, "pageMap">, index: number): number | null {
  let off = book.pageMap[0][1];
  for (const [start, o] of book.pageMap) if (index >= start) off = o;
  const p = index + off;
  return p >= 1 ? p : null;
}

/** Index de scan pour une page imprimée (première occurrence). */
export function scanIndex(book: Pick<Book, "pageMap" | "scan">, page: number): number {
  for (let i = 0; i < book.scan.count; i++) {
    const p = printedPage(book, i);
    if (p !== null && p >= page) return i;
  }
  return 0;
}

export function videoThumb(id: string, q: "hq" | "mq" | "maxres" = "hq") {
  return `https://i.ytimg.com/vi/${id}/${q === "maxres" ? "maxresdefault" : q === "mq" ? "mqdefault" : "hqdefault"}.jpg`;
}

export const totals = {
  videos: videos.length,
  hours: Math.round(videos.reduce((s, v) => s + v.duration, 0) / 3600),
  books: books.length,
  articles: articles.length,
  pages: books.reduce((s, b) => s + b.scan.count, 0),
};
