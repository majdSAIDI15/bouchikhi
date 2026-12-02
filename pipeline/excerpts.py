"""Choisit l'extrait de chaque article : le premier vrai paragraphe, pas les remerciements ni un début de liste.

Usage : python excerpts.py site/content/articles.json
Aucun texte n'est rédigé : l'extrait est toujours une phrase de l'article, coupée à ~230 caractères.
"""
import html, json, re, sys

# Débuts de paragraphe qui ne disent rien du sujet : formules d'ouverture, remerciements, éléments de liste.
SKIP = re.compile(
    r"^\s*(?:[-–—•*]|\(?[0-9٠-٩]+[).\-]|"
    r"(?:اولا|ثانيا|ثالثا|رابعا|خامسا)\s*[:\-–]|"
    r"(?:ال)?شكر|نشكر|اشكر|بسم الله|الحمد لله|الحمدلله|السلام عليكم|ايها |اخواني|اخواتي|استعين|نستعين|اللهم|"
    r"(?:ال)?سادة|حضرات|فضيلة|سعادة)"
)
NORM = str.maketrans("أإآ", "ااا")


def plain(h: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", h))).strip()


def pick(blocks: list) -> str:
    paras = [plain(b["h"]) for b in blocks if b.get("t") == "p"]
    good = [
        p
        for p in paras
        if len(p) > 80
        and not SKIP.match(p.translate(NORM))
        and "شكر" not in p[:45]
        # une courte phrase qui annonce une liste (« … ما يلي: ») n'est pas un bon extrait
        and not (len(p) < 180 and p.rstrip().endswith(":"))
    ]
    ex = good[0] if good else next((p for p in paras if len(p) > 80), "")
    return (ex[:230].rsplit(" ", 1)[0] + "…") if len(ex) > 230 else ex


if __name__ == "__main__":
    path = sys.argv[1]
    arts = json.load(open(path, encoding="utf-8"))
    changed = 0
    for a in arts:
        ex = pick(a["blocks"])
        if ex and ex != a.get("excerpt"):
            a["excerpt"] = ex
            changed += 1
    json.dump(arts, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"{changed} extraits mis à jour sur {len(arts)}")
