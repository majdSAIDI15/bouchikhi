"""Convertit les articles bruts (hiragate API + pages almahajjafes) en JSON par blocs pour le site.

Usage: python build_articles.py <scratch/articles> <site/content/articles.json>
"""
import json, os, re, sys, html
from bs4 import BeautifulSoup, NavigableString, Tag

SRC, OUT = sys.argv[1], sys.argv[2]

MONTHS = {"يناير": 1, "فبراير": 2, "مارس": 3, "أبريل": 4, "ابريل": 4, "ماي": 5, "مايو": 5, "يونيو": 6, "يونيه": 6,
          "يوليوز": 7, "يوليو": 7, "غشت": 8, "أغسطس": 8, "شتنبر": 9, "سبتمبر": 9, "أكتوبر": 10, "اكتوبر": 10,
          "نونبر": 11, "نوفمبر": 11, "دجنبر": 12, "ديسمبر": 12}

AR = r"؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿"
AYAH_RE = re.compile(r"﴿([^﴾]{1,1200})﴾\s*(\(\s*([" + AR + r"\s]+)\s*[:：]\s*([\d٠-٩\-–, ]+)\s*\))?")


def inline_html(node) -> str:
    """Sérialise un nœud en HTML inline minimal (strong, em, sup) ; le reste devient du texte."""
    out = []
    for ch in node.children:
        if isinstance(ch, NavigableString):
            out.append(html.escape(str(ch), quote=False))
        elif isinstance(ch, Tag):
            name = ch.name.lower()
            if name in ("strong", "b"):
                inner = inline_html(ch)
                if inner.strip():
                    out.append(f"<strong>{inner}</strong>")
            elif name in ("em", "i"):
                inner = inline_html(ch)
                if inner.strip():
                    out.append(f"<em>{inner}</em>")
            elif name == "sup":
                out.append(f"<sup>{inline_html(ch)}</sup>")
            elif name == "br":
                out.append("\n")
            elif name in ("script", "style", "img", "iframe", "noscript"):
                continue
            else:
                out.append(inline_html(ch))
    return "".join(out)


PUA = {"": "عز وجل", "": "عز وجل", "": "صلى الله عليه وسلم", "": "رضي الله عنه",
       "": "رضي الله عنهما", "": " ", "": "*"}


def decorate(s: str) -> str:
    """Balise les versets ﴿…﴾ et leur référence pour la fonte coranique."""
    for k, v in PUA.items():
        s = s.replace(k, v)
    s = re.sub(r"[-]", "", s)
    def rep(m):
        ref = ""
        if m.group(2):
            ref = f'<span class="ayah-ref">({m.group(3).strip()}: {m.group(4).strip().translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))})</span>'
        return f'<span class="ayah">﴿{m.group(1).strip()}﴾</span>{ref}'
    s = AYAH_RE.sub(rep, s)
    s = s.replace(" ", " ")
    s = re.sub(r"[ \t]{2,}", " ", s)
    return s.strip()


def plain(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html.unescape(s))).strip()


def blocks_from(container: Tag):
    blocks = []
    for el in container.find_all(recursive=False):
        name = el.name.lower()
        if name in ("div",) and el.get("class") and any(c in " ".join(el.get("class")) for c in ("share", "sharedaddy", "jp-", "addtoany", "wpcnt", "yarpp", "related")):
            continue
        if name in ("h1", "h2", "h3", "h4", "h5", "h6"):
            t = decorate(inline_html(el)).replace("\n", " ")
            if plain(t):
                blocks.append({"t": "h", "h": t})
            continue
        if name == "blockquote":
            t = decorate(inline_html(el))
            for part in [x.strip() for x in t.split("\n") if plain(x)]:
                blocks.append({"t": "q", "h": part})
            continue
        if name in ("ul", "ol"):
            for li in el.find_all("li"):
                t = decorate(inline_html(li)).replace("\n", " ")
                if plain(t):
                    blocks.append({"t": "li", "h": t})
            continue
        if name in ("p", "div"):
            if name == "div" and el.find(["p", "h2", "h3", "h4"]):
                blocks += blocks_from(el)
                continue
            raw = inline_html(el)
            for part in raw.split("\n"):
                t = decorate(part)
                p = plain(t)
                if not p or p in ("&nbsp;",):
                    continue
                # Un paragraphe court entièrement en gras = intertitre
                stripped = re.sub(r"</?strong>", "", t).strip()
                if t.startswith("<strong>") and t.endswith("</strong>") and len(p) < 110 and t.count("<strong>") == 1:
                    blocks.append({"t": "h", "h": stripped})
                else:
                    blocks.append({"t": "p", "h": t})
    return blocks


def finalize_blocks(blocks):
    # Fusionne les doublons consécutifs et repère la zone des notes (الهوامش) en fin d'article
    out = []
    in_notes = False
    for b in blocks:
        p = plain(b["h"])
        if re.fullmatch(r"[\-–—_*\s]+", p):
            continue
        if re.match(r"^(الهوامش|هوامش|المراجع|الإحالات)\s*:?$", p):
            in_notes = True
            out.append({"t": "h", "h": p})
            continue
        if in_notes and b["t"] == "p":
            b = {"t": "n", "h": b["h"]}
        if out and out[-1]["h"] == b["h"]:
            continue
        out.append(b)
    return out


def series_of(title: str):
    m = re.search(r"^(.*?)[\s\-–:]*\(?\s*(?:الحلقة|ح)\s*([\d٠-٩]+)\s*\)?\s*$", title)
    if m:
        return {"title": m.group(1).strip(" -–:("), "part": int(m.group(2).translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))}
    m = re.search(r"^(.*?)\s*\(\s*([\d٠-٩]+)\s*\)\s*(?::|$)", title)
    if m and len(m.group(1)) > 6:
        return {"title": m.group(1).strip(" -–:"), "part": int(m.group(2).translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))}
    return None


def words(blocks):
    return sum(len(plain(b["h"]).split()) for b in blocks)


articles = []

# --- hiragate (مجلة حراء) ---
for p in json.load(open(os.path.join(SRC, "hiragate.json"), encoding="utf-8")):
    title = plain(p["title"]["rendered"]).replace("”", "«").replace("“", "»")
    title = re.sub(r"\s+", " ", title)
    soup = BeautifulSoup("<div id='root'>" + p["content"]["rendered"] + "</div>", "lxml")
    blocks = finalize_blocks(blocks_from(soup.select_one("#root")))
    articles.append({
        "slug": f"h{p['id']}", "source": "hira", "url": p["link"], "title": title,
        "date": p["date"][:10], "issue": None, "category": None, "tags": [],
        "series": series_of(title), "blocks": blocks, "words": words(blocks),
    })

# --- almahajjafes (جريدة المحجة) ---
lst = json.load(open(os.path.join(SRC, "mahajja", "list.json"), encoding="utf-8"))
for l in lst:
    fp = os.path.join(SRC, "mahajja", "pages", f"{l['id']}.html")
    if not os.path.exists(fp):
        print("missing page", l["id"]); continue
    s = BeautifulSoup(open(fp, encoding="utf-8").read(), "lxml")
    h1 = s.select_one("h1.entry-title") or s.select_one("h1")
    for bubble in h1.select("span, .tc-comment-bubble, a.comments-link"):
        bubble.decompose()
    title = re.sub(r"\s+\d+\s*$", "", h1.get_text(" ", strip=True)).strip()
    meta = s.select_one(".entry-meta")
    meta_t = meta.get_text(" ", strip=True) if meta else ""
    issue = re.search(r"العدد\s*([\d٠-٩]+)", meta_t)
    cat = None
    mcat = re.search(r"العدد\s*[\d٠-٩]+\s*/\s*([^\n]+?)\s+(?:الوسوم|الكاتب)", meta_t)
    if mcat:
        cat = mcat.group(1).strip()
    tags = []
    mt = re.search(r"الوسوم\s*:\s*(.+?)\s+الكاتب", meta_t)
    if mt:
        tags = [t.strip() for t in mt.group(1).split("/") if t.strip() and "البوشيخي" not in t]
    dm = re.search(r"(\d{1,2})\s+([" + AR + r"]+)\s*,?\s*(\d{4})", meta_t)
    date = None
    if dm and dm.group(2) in MONTHS:
        date = f"{int(dm.group(3)):04d}-{MONTHS[dm.group(2)]:02d}-{int(dm.group(1)):02d}"
    else:
        um = re.search(r"/(\d{4})/(\d{2})/", l["url"])
        date = f"{um.group(1)}-{um.group(2)}-01" if um else None
    content = s.select_one(".entry-content")
    for junk in content.select(".sharedaddy, .jp-relatedposts, script, style, .addtoany_share_save_container, .yarpp-related, .wpcnt"):
        junk.decompose()
    blocks = finalize_blocks(blocks_from(content))
    articles.append({
        "slug": f"m{l['id']}", "source": "mahajja", "url": l["url"].replace("http://", "https://"), "title": title,
        "date": date, "issue": issue.group(1) if issue else None, "category": cat, "tags": tags[:8],
        "series": series_of(title), "blocks": blocks, "words": words(blocks),
    })

articles.sort(key=lambda a: a["date"] or "", reverse=True)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(articles, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(articles), "articles ->", OUT, os.path.getsize(OUT) // 1024, "KB")
for a in articles:
    print(a["slug"], a["date"], a["issue"], a["words"], len(a["blocks"]), (a["series"] or {}).get("part", ""), a["title"][:70], "|", a["category"])


# ---------- Post-traitement : titres, doublons, fiabilité des dates, extraits ----------
def norm_title(t):
    t = re.sub(r"[ً-ْـ]", "", t)  # tashkeel + tatweel
    t = re.sub(r"[أإآ]", "ا", t).replace("ى", "ي").replace("ة", "ه")
    t = re.sub(r"\(\*\)|[«»\"“”().:،,؟?!\-–]", " ", t)
    return re.sub(r"\s+", " ", t).strip()

def clean_title(t):
    t = t.replace("ـ", "")
    t = re.sub(r"\(\*\)", "", t)
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"\(\s*", "(", t); t = re.sub(r"\s*\)", ")", t)
    t = re.sub(r"(\S)\(", lambda m: m.group(1) + " (", t)
    return t

from collections import Counter
date_count = Counter(a["date"] for a in articles if a["source"] == "mahajja")
kept, seen = [], {}
for a in sorted(articles, key=lambda a: -a["words"]):
    a["title"] = clean_title(a["title"])
    key = (a["source"], norm_title(a["title"]))
    if key in seen:
        seen[key].setdefault("dupes", []).append(a["url"])
        continue
    seen[key] = a
    kept.append(a)
TITLE_OVERRIDE = {"m17065": "إقامة المصطلح الأصل"}
for a in kept:
    a["title"] = TITLE_OVERRIDE.get(a["slug"], a["title"])
    a["title"] = a["title"].translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))
    a["dateReliable"] = not (a["source"] == "mahajja" and date_count[a["date"]] >= 3) and not (a["source"] == "hira")
    first = next((b for b in a["blocks"] if b["t"] == "p" and len(plain(b["h"])) > 80), None)
    ex = plain(first["h"]) if first else ""
    a["excerpt"] = (ex[:230].rsplit(" ", 1)[0] + "…") if len(ex) > 230 else ex
    a["minutes"] = max(1, round(a["words"] / 180))
# liens croisés حراء <-> المحجة sur titre identique
by_norm = {}
for a in kept:
    by_norm.setdefault(norm_title(a["title"]), []).append(a)
for group in by_norm.values():
    if len({a["source"] for a in group}) > 1:
        for a in group:
            a["alsoIn"] = [b["slug"] for b in group if b is not a]
kept.sort(key=lambda a: (a["source"] != "mahajja", -(int(a["issue"]) if a["issue"] else 0), a["date"] or ""), reverse=False)
json.dump(kept, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("after dedupe:", len(kept), "articles", os.path.getsize(OUT) // 1024, "KB;", sum(1 for a in kept if a.get("alsoIn")), "cross-linked")
