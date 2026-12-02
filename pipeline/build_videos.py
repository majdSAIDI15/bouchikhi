"""Construit content/videos.json (séries, axes, titres nettoyés) à partir des métadonnées yt-dlp.

Usage: python build_videos.py <meta.jsonl> <site/content>
"""
import json, os, re, sys

META, OUT = sys.argv[1], sys.argv[2]
vids = {}
for line in open(META, encoding="utf-8"):
    v = json.loads(line)
    vids[v["id"]] = v

THEMES = [
    {"slug": "quran", "title": "القرآن الكريم ومفاهيمه", "short": "القرآن ومفاهيمه"},
    {"slug": "huda", "title": "الهدى المنهاجي", "short": "الهدى المنهاجي"},
    {"slug": "mustalah", "title": "الدراسة المصطلحية والتراث", "short": "المصطلح والتراث"},
    {"slug": "lisan", "title": "اللسان العربي", "short": "اللسان العربي"},
    {"slug": "umma", "title": "الأمة وقضايا النهضة", "short": "الأمة والنهضة"},
    {"slug": "tarbiya", "title": "التربية والتزكية", "short": "التربية والتزكية"},
    {"slug": "sira", "title": "السيرة النبوية", "short": "السيرة النبوية"},
    {"slug": "shahadat", "title": "شهادات ولقاءات", "short": "شهادات ولقاءات"},
]

SURAS = {"b6ZLaKWrBx4": (1, "مدخل"), "KDWULSRfHKs": (2, "سورة العلق"), "3JWXy9nA5KY": (3, "سورة القلم"),
         "tthhymUHqQU": (4, "سورة المزمل"), "Ga7QP5SrZMk": (5, "سورة المدثر"), "knJOJE9rcks": (6, "سورة الفاتحة"),
         "YDwa9Ng0-Kw": (7, "سورتا المسد والتكوير"), "iMNaAUHyseo": (8, "سورة الأعلى"), "kRcorrJemSg": (9, "سورة الليل"),
         "SkI_V0nMKjM": (10, "سورة الفجر (1)"), "D7FpiRO5ZaE": (11, "سورة الفجر (2)"), "NuEzADVNQXc": (12, "سورة الضحى"),
         "wdShKBX-Nno": (13, "سورة الشرح"), "5_iUi9fyfkM": (14, "سورة العصر (1)"), "tFuGqEJ_0Jo": (15, "سورة العصر (2)"),
         "4JXCdbIkznA": (16, "سورة العاديات"), "FcVHtZD1qgE": (17, "سورة الكوثر"), "aB56rL03yMg": (18, "سورة التكاثر"),
         "TIFfPkWO2F0": (19, "سورة الماعون"), "1cFMnghhakM": (20, "سورة الكافرون"), "mvYhTmXcS0g": (21, "سورة الفيل"),
         "GvXOpLGUSWo": (22, "سورة الفلق"), "sjHoQYRkOyU": (23, "سورة الناس"), "dV_wHrcrlrc": (26, "سورة النجم (2)")}

SERIES = [
    {"slug": "huda-durus", "title": "دروس الهدى المنهاجي في القرآن الكريم", "subtitle": "في السور على ترتيب النزول", "theme": "huda",
     "intro": "سلسلة دروس يتتبع فيها الدكتور الشاهد البوشيخي «الهدى المنهاجي» في سور القرآن الكريم، سورةً سورة، على ترتيب النزول: من العلق والقلم والمزمل والمدثر إلى قصار السور. سُجّلت أغلب حلقاتها سنة 2013م، ولا تتوفر على القناة الحلقتان 24 و25.",
     "ids": sorted(SURAS, key=lambda k: SURAS[k][0])},
    {"slug": "huda-2010", "title": "محاضرة الهدى المنهاجي في القرآن الكريم", "subtitle": "في خمسة أجزاء", "partBase": "الهدى المنهاجي في القرآن الكريم", "theme": "huda",
     "intro": "محاضرة تأسيسية في مفهوم «الهدى المنهاجي» نُشرت على القناة مجزأةً في خمسة مقاطع.",
     "ids": ["hRq65nfCn2w", "wqfBwgljIa8", "jDZjlmQkVlA", "2VAUUG-mrTU", "cHxVsJ26yrI"]},
    {"slug": "quran-insan", "title": "القرآن والإنسان", "subtitle": "محاضرة في سبعة أجزاء", "theme": "quran",
     "intro": "محاضرة نُشرت مجزأةً في سبعة مقاطع، وهي من أكثر تسجيلات القناة مشاهدةً. وقد طُبع موضوعها في رسالة «القرآن والإنسان: أية علاقة؟».",
     "ids": ["tki4F8JRGH0", "FW_LKRXSnGM", "ARL9efuZZAw", "-OMYC-lVgho", "Z8kgOZTqyVk", "iJembLp9W5Q", "ypQubrSQfUM"], "book": "al-quran-wal-insan"},
    {"slug": "arabiyya-tajdid", "title": "العربية وتجديد الدين", "subtitle": "محاضرة في ثلاثة أجزاء", "theme": "lisan",
     "intro": "محاضرة في منزلة العربية من تجديد أمر الدين، نُشرت في ثلاثة مقاطع، ونُشرت كاملةً في تسجيل مستقل.",
     "ids": ["fKXAXYHGTq8", "nk8IWmuloDM", "-4k9Y4oKDGg"]},
    {"slug": "amn", "title": "مفهوم الأمن في القرآن الكريم", "subtitle": "محاضرة في ثلاثة أجزاء", "theme": "quran",
     "intro": "دراسة مفهومية لـ«الأمن» في القرآن الكريم، نُشرت في ثلاثة مقاطع.",
     "ids": ["NezUex8wCsw", "Y7_2k20Oayo", "9_vhzpnOuPU"]},
    {"slug": "lisan-arabi", "title": "منزلة اللسان العربي", "subtitle": "أربعة مجالس", "theme": "lisan",
     "intro": "أربعة مجالس في منزلة اللسان العربي، سُجّلت في أبريل 2014م.",
     "ids": ["qWZFYsGVU_o", "Kh3a_3QOj1g", "ELx7lK7Hcfc", "L2AibaM7xZw"]},
    {"slug": "azmat-tarbiya", "title": "نظرات في أزمة التربية في الأمة الإسلامية", "subtitle": "أربعة أجزاء", "theme": "tarbiya",
     "intro": "نظرات في أزمة التربية، نُشرت في أربعة مقاطع، ولها تسجيل مطوّل مستقل.",
     "ids": ["x4JXf0SbZsA", "Efhl9_UrueY", "iyCP_MJ8Ooc", "E2UOtLYPuiQ"]},
    {"slug": "manhaj", "title": "المنهج وأهميته", "subtitle": "جزآن", "theme": "mustalah", "intro": None,
     "ids": ["96WQD7vpE-c", "8ki8u7ZkGRU"]},
    {"slug": "siyam", "title": "الصيام طهارة", "subtitle": "جزآن", "theme": "tarbiya", "intro": None,
     "ids": ["SnmdQg_Lu_I", "C08QIiexw3I"]},
    {"slug": "turath", "title": "دراسة التراث", "subtitle": "جزآن", "theme": "mustalah", "intro": None,
     "ids": ["f_6PPbLlM3Q", "9Uf3YR8uYMg"]},
    {"slug": "ruh-shabab", "title": "روح الشباب", "subtitle": "الندوة العالمية للشباب الإسلامي", "theme": "umma", "intro": None,
     "ids": ["clSRV0BV2WY", "rz0jEr8J-IA"]},
    {"slug": "ihtifa", "title": "أمسية احتفاء بالأستاذ الدكتور الشاهد البوشيخي", "subtitle": "ثلاثة أجزاء", "theme": "shahadat",
     "intro": "أمسية تكريمية سُجّلت في فبراير 2016م.", "ids": ["mGAc89hA5YE", "DoT9DU6ZqUc", "BnNY7Symt9E"]},
]

THEME_OF = {
    # القرآن ومفاهيمه
    **{k: "quran" for k in ["dSBAN3ms8QY", "DiKcSfyPpaU", "H5KRjqvqOcA", "lIx8Ng-uwYg", "E62xyAZtR-I", "x8p3lHACSGU",
                            "0RnEa__paKA", "ZgrYjoR0TxM", "CYOej0uvz5k", "vt0rXjp7h0U", "d1jl2b_5bcU", "2vAn0y9uCRU",
                            "8L5cWKvNIQI", "A2p19-Q4hhM", "QVZQGM9JH5M", "RTz3KYEj7Ws", "v0k23Crq00U", "K6d40CcCnYU"]},
    **{k: "huda" for k in ["roLrH0E1x8Q", "b7v802Y-s04"]},
    **{k: "mustalah" for k in ["g7Dp3za78jo", "8z8jwHkvkjE", "PHlvgsqtqmM", "oMTqiVGhC9Q", "gGukkLnWq1o", "h7mK6fI19xM", "Ccq46Chx1N4"]},
    **{k: "lisan" for k in ["mHCe8letnw0"]},
    **{k: "umma" for k in ["UBOvk4q1NKo", "EDAvxiaTyc8", "i584jM_StnU", "0RnFOKJGqmY", "drG7jHvWiqU", "tlgKjpR3k-A", "rVFEdkUzQ6w", "MccJDuMM-yo"]},
    **{k: "tarbiya" for k in ["igjxwg_s1Fk", "WW7qB9dHTsc"]},
    **{k: "sira" for k in ["ZyLWIiB3P44", "bG7WATmpmK8", "67PkEQlO2f8"]},
    **{k: "shahadat" for k in ["xrTrGgOZSbg", "1CfDATKnLuA", "GftYm4TDR3M"]},
}

TITLE_FIX = {
    "GftYm4TDR3M": "محاضرة من الأرشيف",
    "1CfDATKnLuA": "مداخلة في ندوة",
    "Ccq46Chx1N4": "«دراسات مصطلحية»: تقديم د. محمد العوضي للكتاب",
    "xrTrGgOZSbg": "حديث الذكريات",
    "v0k23Crq00U": "المؤتمر العالمي الأول للقرآن الكريم: الافتتاحية",
    "RTz3KYEj7Ws": "المدارسات القرآنية: المنهجية والتطبيق",
    "A2p19-Q4hhM": "قصة آدم (مقتطف)",
    "dSBAN3ms8QY": "القرآن والإنسان (2012)",
    "rVFEdkUzQ6w": "كلمة في مؤتمر القدس",
    "mHCe8letnw0": "العربية وتجديد الدين (التسجيل الكامل)",
    "WW7qB9dHTsc": "نظرات في أزمة التربية (التسجيل المطوّل)",
    "roLrH0E1x8Q": "نظرات في الهدى المنهاجي في القرآن الكريم",
    "b7v802Y-s04": "الهدى المنهاجي في القرآن الكريم (2015)",
}


def clean(t):
    t = t.replace("القرأن", "القرآن").replace("الإنتفاع", "الانتفاع").replace("الشاهِد", "الشاهد")
    t = re.sub(r"(للدكتور|أ\s*د|الأستاذ الدكتور)?\s*الشاهد\s+(محمد\s+)?البوشيخي", "", t)
    t = t.replace("ـ", " ").replace(" و ", " و")
    t = re.sub(r"\s*[-–:]\s*$", "", t.strip())
    t = re.sub(r"^\s*[-–:]\s*", "", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


series_of = {}
for s in SERIES:
    for i, vid in enumerate(s["ids"]):
        series_of[vid] = (s["slug"], i + 1)

out = []
for vid, v in vids.items():
    sslug, part = series_of.get(vid, (None, None))
    if vid in SURAS:
        n, sura = SURAS[vid]
        title = f"الدرس {n}: {sura}" if n > 1 else "الدرس 1: مدخل إلى الهدى المنهاجي"
    elif vid in TITLE_FIX:
        title = TITLE_FIX[vid]
    else:
        title = clean(v["title"])
        if sslug:
            ser = next(s for s in SERIES if s["slug"] == sslug)
            base = ser.get("partBase", ser["title"])
            title = f"{base} — الجزء {part}"
    theme = None
    if sslug:
        theme = next(s for s in SERIES if s["slug"] == sslug)["theme"]
    theme = THEME_OF.get(vid, theme)
    if not theme:
        print("NO THEME", vid, v["title"])
    title = title.translate(str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩"))
    d = v["upload_date"]
    out.append({
        "id": vid, "title": title, "ytTitle": v["title"].strip(),
        "date": f"{d[:4]}-{d[4:6]}-{d[6:]}", "duration": v["duration"], "views": v["view_count"],
        "series": sslug, "part": part if sslug else None, "theme": theme,
    })

out.sort(key=lambda x: x["date"], reverse=True)
json.dump({"themes": THEMES, "series": SERIES, "videos": out}, open(os.path.join(OUT, "videos.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
print(len(out), "videos;", sum(1 for x in out if x["series"]), "in series;", round(sum(x["duration"] for x in out) / 3600, 1), "hours")
for x in out:
    print(x["date"], x["theme"], (x["series"] or "-"), x["title"])
