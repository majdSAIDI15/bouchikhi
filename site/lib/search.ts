"use client";

import MiniSearch, { type SearchResult } from "minisearch";
import { normalizeArabic, stripPrefix, termPattern } from "./arabic";

export type DocType = "book" | "chapter" | "video" | "series" | "article" | "page" | "para" | "back";
export type SearchDoc = { id: string; type: DocType; title: string; sub: string; url: string; text: string };
/** exact : nombre de mots de la requête trouvés tels quels (ou en début de mot), pour classer avant le score. */
export type Hit = SearchDoc & { score: number; terms: string[]; exact: number };

const TYPE_LABEL: Record<DocType, string> = {
  book: "الكتب",
  chapter: "فصول الكتب",
  video: "المحاضرات",
  series: "سلاسل المحاضرات",
  article: "المقالات",
  page: "الصفحات",
  para: "فقرات من المقالات",
  back: "من ظهر الغلاف",
};
export const typeLabel = (t: DocType) => TYPE_LABEL[t];

const tokenize = (s: string) => s.split(/[^\p{L}\p{N}]+/u);

function indexTerm(term: string): string | string[] | null {
  const n = normalizeArabic(term);
  if (n.length < 2) return null;
  const s = stripPrefix(n);
  return s !== n ? [n, s] : n;
}
function queryTerm(term: string): string | null {
  const n = normalizeArabic(term);
  if (n.length < 2) return null;
  return stripPrefix(n);
}

type FullPayload = { docs: SearchDoc[]; a: [string, string, string][]; p: [number, number, string][] };

function expandFull(f: FullPayload): SearchDoc[] {
  const out = [...f.docs];
  for (const [ai, block, text] of f.p) {
    const [slug, title, sub] = f.a[ai];
    out.push({ id: `p:${slug}:${block}`, type: "para", title, sub, url: `/maqalat/${slug}/#p-${block}`, text });
  }
  return out;
}

const cache = new Map<string, Promise<MiniSearch<SearchDoc>>>();

export function loadIndex(name: "light" | "full"): Promise<MiniSearch<SearchDoc>> {
  if (!cache.has(name)) {
    cache.set(
      name,
      fetch(`/search/${name}.json`)
        .then((r) => r.json() as Promise<SearchDoc[] | FullPayload>)
        .then((payload) => {
          const docs = Array.isArray(payload) ? payload : expandFull(payload);
          const ms = new MiniSearch<SearchDoc>({
            fields: ["title", "text"],
            storeFields: ["type", "title", "sub", "url", "text"],
            tokenize,
            processTerm: indexTerm as (t: string) => string,
          });
          ms.addAll(docs);
          return ms;
        }),
    );
  }
  return cache.get(name)!;
}

/** Sépare la requête en termes libres et en expressions exactes entre guillemets. */
export function parseQuery(q: string) {
  const phrases: string[] = [];
  const rest = q.replace(/["«“”»]([^"«“”»]+)["«“”»]/g, (_, p: string) => {
    phrases.push(p.trim());
    return " " + p + " ";
  });
  return { text: rest.trim(), phrases: phrases.filter(Boolean) };
}

export function runSearch(ms: MiniSearch<SearchDoc>, q: string, limit = 60): Hit[] {
  const { text, phrases } = parseQuery(q);
  if (!text) return [];
  // Tolérance aux fautes seulement sur les mots longs (sinon « تكريم » ramène « كريم »).
  let res: SearchResult[] = ms.search(text, {
    processTerm: queryTerm as (t: string) => string,
    prefix: (t) => t.length > 2,
    fuzzy: (t) => (t.length > 5 ? 1 : false),
    boost: { title: 3 },
    combineWith: "AND",
  });
  if (!res.length && !phrases.length) {
    res = ms.search(text, { processTerm: queryTerm as (t: string) => string, prefix: true, fuzzy: (t) => (t.length > 4 ? 1 : false), boost: { title: 3 }, combineWith: "OR" });
  }
  // Les correspondances exactes (mot entier ou début de mot) passent avant les rapprochements approximatifs.
  const qTerms = [...new Set(tokenize(text).map(queryTerm).filter((t): t is string => !!t))];
  const exactness = (r: SearchResult) => qTerms.filter((q) => r.terms.some((t) => t === q || t.startsWith(q))).length;
  res = res
    .map((r) => ({ r, e: exactness(r) }))
    .sort((a, b) => b.e - a.e || b.r.score - a.r.score)
    .map((x) => Object.assign(x.r, { exact: x.e }));
  if (phrases.length) {
    const np = phrases.map(normalizeArabic);
    res = res.filter((r) => {
      const hay = normalizeArabic(`${r.title} ${r.text}`);
      return np.every((p) => hay.includes(p));
    });
  }
  return res.slice(0, limit).map((r) => ({
    id: String(r.id),
    type: r.type,
    title: r.title,
    sub: r.sub,
    url: r.url,
    text: r.text,
    score: r.score,
    exact: (r as SearchResult & { exact?: number }).exact ?? 0,
    terms: phrases.length ? phrases.map(normalizeArabic) : [...new Set(r.terms)],
  }));
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/** Extrait autour de la première occurrence, avec surlignage (HTML échappé). */
export function snippet(text: string, terms: string[], radius = 90): string {
  if (!text) return "";
  const pats = terms.filter((t) => t.length > 1).map((t) => termPattern(stripPrefix(t)).replace(/\\ /g, "\\s+"));
  if (!pats.length) return escapeHtml(text.slice(0, radius * 2)) + (text.length > radius * 2 ? "…" : "");
  const re = new RegExp(`(${pats.join("|")})`, "g");
  const first = text.search(new RegExp(pats.join("|")));
  let start = 0;
  let end = Math.min(text.length, radius * 2);
  if (first > radius) {
    start = text.lastIndexOf(" ", first - radius) + 1;
    end = Math.min(text.length, first + radius);
  }
  const piece = text.slice(start, end);
  return (start > 0 ? "…" : "") + escapeHtml(piece).replace(re, '<mark class="hit">$1</mark>') + (end < text.length ? "…" : "");
}

export function highlight(text: string, terms: string[]): string {
  const pats = terms.filter((t) => t.length > 1).map((t) => termPattern(stripPrefix(t)));
  if (!pats.length) return escapeHtml(text);
  return escapeHtml(text).replace(new RegExp(`(${pats.join("|")})`, "g"), '<mark class="hit">$1</mark>');
}
