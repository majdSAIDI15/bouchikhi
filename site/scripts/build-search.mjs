// Génère les documents de recherche statiques : public/search/light.json et public/search/full.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => JSON.parse(readFileSync(join(root, "content", f), "utf8"));
const books = read("books.json");
const scans = read("scans.json");
const { videos, series, themes } = read("videos.json");
const articles = read("articles.json");

const plain = (h) =>
  h
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
const SRC = { mahajja: "جريدة المحجة", hira: "مجلة حراء" };
const AR = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

function printed(book, index) {
  let off = book.pageMap[0][1];
  for (const [s, o] of book.pageMap) if (index >= s) off = o;
  const p = index + off;
  return p >= 1 ? p : null;
}

const light = [];
const full = [];
const fullArticles = [];
const fullParas = [];

for (const b of books) {
  light.push({
    id: `b:${b.slug}`,
    type: "book",
    title: b.title,
    sub: [b.kind, b.series, AR(b.year)].filter(Boolean).join(" · "),
    url: `/kutub/${b.slug}/`,
    text: [b.subtitle, b.intro, b.toc.map((t) => t.t).join(" ")].join(" "),
  });
  b.toc.forEach((t, i) => {
    if (!t.p) return;
    light.push({
      id: `c:${b.slug}:${i}`,
      type: "chapter",
      title: t.t,
      sub: `${b.title} · ص ${AR(t.p)}`,
      url: `/kutub/${b.slug}/qiraa/#page-${t.p}`,
      text: "",
    });
  });
  if (b.back) {
    full.push({ id: `bk:${b.slug}`, type: "back", title: b.title, sub: "ظهر الغلاف", url: `/kutub/${b.slug}/#back`, text: b.back.text });
  }
  void scans;
  void printed;
}

const seriesBy = Object.fromEntries(series.map((s) => [s.slug, s]));
const themeBy = Object.fromEntries(themes.map((t) => [t.slug, t]));
for (const s of series) {
  light.push({
    id: `s:${s.slug}`,
    type: "series",
    title: s.title,
    sub: `${s.subtitle} · ${AR(s.ids.length)} تسجيلات`,
    url: `/muhadarat/?series=${s.slug}`,
    text: s.intro ?? "",
  });
}
for (const v of videos) {
  const s = v.series ? seriesBy[v.series] : null;
  const d = v.duration;
  const dur = d >= 3600 ? `${Math.floor(d / 3600)}:${String(Math.floor((d % 3600) / 60)).padStart(2, "0")}` : `${Math.floor(d / 60)} د`;
  light.push({
    id: `v:${v.id}`,
    type: "video",
    title: v.title,
    sub: [s ? s.title : themeBy[v.theme]?.title, AR(v.date.slice(0, 4)), AR(dur)].filter(Boolean).join(" · "),
    url: `/muhadarat/${v.id}/`,
    text: [v.ytTitle, s?.title].filter(Boolean).join(" "),
  });
}

for (const a of articles) {
  const headings = a.blocks.filter((b) => b.t === "h").map((b) => plain(b.h)).join(" ");
  light.push({
    id: `a:${a.slug}`,
    type: "article",
    title: a.title,
    sub: [SRC[a.source], a.issue ? `العدد ${AR(a.issue)}` : null, a.date ? AR(a.date.slice(0, 4)) : null].filter(Boolean).join(" · "),
    url: `/maqalat/${a.slug}/`,
    text: [a.excerpt, headings, (a.tags || []).join(" ")].join(" "),
  });
  const ai = fullArticles.push([a.slug, a.title, SRC[a.source]]) - 1;
  a.blocks.forEach((b, i) => {
    const t = plain(b.h);
    if (t.length < 25) return;
    fullParas.push([ai, i + 1, t]);
  });
}

const pages = [
  ["السيرة", "/sira/", "السيرة الذاتية والمسار العلمي والخط الزمني والببليوغرافيا"],
  ["المحاضرات", "/muhadarat/", "كل المحاضرات والدروس المسجلة"],
  ["الكتب", "/kutub/", "المكتبة والكتب الممسوحة"],
  ["المقالات", "/maqalat/", "مقالات جريدة المحجة ومجلة حراء"],
  ["اسأل", "/is-al/", "المساعد الذكي قريبا"],
  ["عن المنصة", "/an/", "حول المشروع والمصادر والحقوق"],
];
for (const [title, url, text] of pages) light.push({ id: `g:${url}`, type: "page", title, sub: "صفحة", url, text });

mkdirSync(join(root, "public", "search"), { recursive: true });
writeFileSync(join(root, "public", "search", "light.json"), JSON.stringify(light));
writeFileSync(join(root, "public", "search", "full.json"), JSON.stringify({ docs: full, a: fullArticles, p: fullParas }));
const kb = (f) => Math.round(readFileSync(join(root, "public", "search", f)).length / 1024);
console.log(`search: light ${light.length} docs (${kb("light.json")} KB), full ${full.length + fullParas.length} docs (${kb("full.json")} KB)`);
