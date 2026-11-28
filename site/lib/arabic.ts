// Outils de langue arabe partagés (serveur et client).

const TASHKEEL = /[ؐ-ًؚ-ٰٟۖ-ۭ]/g;
const TATWEEL = /ـ/g;

/** Normalisation de recherche (cahier §5.7) : تشكيل/تطويل ignorés, أ/إ/آ/ا, ى/ي, ة/ه unifiés. */
export function normalizeArabic(input: string): string {
  return input
    .replace(TASHKEEL, "")
    .replace(TATWEEL, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase();
}

const PREFIXES = ["وال", "فال", "بال", "كال", "لل", "ال"];

/** Retire l'article et les proclitiques courants pour rapprocher «المصطلح» de «مصطلح». */
export function stripPrefix(term: string): string {
  for (const p of PREFIXES) {
    if (term.startsWith(p) && term.length - p.length >= 3) return term.slice(p.length);
  }
  return term;
}

export function tokenize(text: string): string[] {
  return normalizeArabic(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t.length > 1);
}

const CLASS: Record<string, string> = {
  ا: "[اأإآٱ]",
  ي: "[يىئ]",
  ه: "[هة]",
  و: "[وؤ]",
};
const MARKS = "[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u0640]*";

/** Expression régulière qui retrouve un terme normalisé dans le texte d'origine (avec tashkeel). */
export function termPattern(term: string): string {
  return [...term]
    .map((c) => (CLASS[c] ?? c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) + MARKS)
    .join("");
}

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
/** Chiffres arabes-indiens (cahier : « ص ٤٥ »). */
export function ar(n: number | string): string {
  return String(n).replace(/\d/g, (d) => DIGITS[Number(d)]);
}

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو", "يوليوز", "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر"];

/** Date au format marocain : « ١٢ ماي ٢٠١٢ ». */
export function arDate(iso: string | null | undefined, withDay = true): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const month = MONTHS[(m || 1) - 1];
  return withDay && d ? `${ar(d)} ${month} ${ar(y)}` : `${month} ${ar(y)}`;
}

export function arYear(iso: string | null | undefined): string {
  return iso ? ar(iso.slice(0, 4)) : "";
}

/** Durée « ١:١٢:٠٥ » ou « ١٢:٠٥ ». */
export function arDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const pad = (x: number) => String(x).padStart(2, "0");
  return ar(h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`);
}

/** Durée lisible : « ساعة و١٢ دقيقة ». */
export function arDurationWords(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  const mins = plural(m, "دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة");
  if (!h) return mins;
  const hs = plural(h, "ساعة", "ساعتان", "ساعات", "ساعة");
  return m ? `${hs} و${mins}` : hs;
}

/** Nombre de vues compact : « ١٤ ألف ». */
export function arViews(n: number): string {
  if (n >= 1000) {
    const k = Math.round(n / 100) / 10;
    return `${ar(String(k).replace(".", "٫"))} ألف`;
  }
  return ar(n);
}

/** Accord simple du nom après un nombre (pluriel arabe). */
export function plural(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${ar(n)} ${few}`;
  return `${ar(n)} ${many}`;
}
