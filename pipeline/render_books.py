"""Rend les PDF scannés en pages WebP individuelles (doubles pages coupées au pli, ordre RTL).

Usage: python render_books.py <data_dir> <site/public/kutub> <out manifest.json>
"""
import json, os, shutil, sys
import fitz
import numpy as np
from PIL import Image

DATA, OUT, MANIFEST = sys.argv[1], sys.argv[2], sys.argv[3]
MAX_H = 1300       # hauteur max d'une page (zoom confortable)
THUMB_H = 240
Q_PAGE, Q_THUMB, Q_COVER = 58, 45, 84

BOOKS = [
    # slug, fichier, type (spread|single), décalage : page imprimée = index + offset
    ("shurut-al-intifa", "uL9ACXDi_260603_204217.pdf", "spread", -7),
    ("ruh-al-umma", "القرآن الكريم روح الأمة الإسلامية.pdf", "single", 1),
    ("tabiatuhu-wa-wazifatuhu", "القرآن طبيعته وظيفته.pdf", "spread", -1),
    ("al-quran-wal-insan", "القرآنو الإنسان.pdf", "spread", -1),
    ("dirasat-mustalahiyya", "دراسات مصطلحية.pdf", "single", None),
    ("takrim-al-insan", "مظاهر تكريم الإنسان في القرآن.pdf", "spread", -1),
    ("mujam-tarikhi", "نحو معجم تاريخي للمصطلحات القرآنية.pdf", "single", None),
    ("al-masala-al-nisaiyya", "نظرات في المسألة النسائية.pdf", "spread", -1),
]
ONLY = set(sys.argv[4].split(",")) if len(sys.argv) > 4 else None


def render(page, max_h):
    z = max_h / page.rect.height
    # ne pas dépasser la résolution native du scan
    imgs = page.get_images(full=True)
    if imgs:
        native_h = sum(x[3] for x in imgs) if len(imgs) > 1 and page.rect.width > page.rect.height else max(x[3] for x in imgs)
        z = min(z, native_h / page.rect.height * 1.0)
    pix = page.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False)
    return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def split_spread(im):
    a = np.asarray(im.convert("L"), dtype=np.float32)
    w = a.shape[1]
    lo, hi = int(w * 0.44), int(w * 0.56)
    col = a[int(a.shape[0] * 0.1):int(a.shape[0] * 0.9), lo:hi].mean(axis=0)
    # pli = colonne la plus sombre (ombre de reliure)
    x = lo + int(np.argmin(col))
    left, right = im.crop((0, 0, x, im.height)), im.crop((x, 0, w, im.height))
    return right, left  # ordre de lecture RTL : droite puis gauche


def clean_gray(im):
    """Niveaux de gris + papier ramené vers le blanc (le 92e centile devient ~248), encre inchangée."""
    g = im.convert("L")
    a = np.asarray(g, dtype=np.float32)
    paper = float(np.percentile(a, 92))
    if paper < 248 and paper > 120:
        a = np.clip(a * (248.0 / paper), 0, 255)
    return Image.fromarray(a.astype(np.uint8), "L")


def fit(im, h):
    if im.height <= h:
        return im
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


manifest = []
for slug, fname, kind, offset in BOOKS:
    if ONLY and slug not in ONLY:
        continue
    src = os.path.join(DATA, fname)
    d = fitz.open(src)
    pages = []
    if kind == "spread":
        back, front = split_spread(render(d[0], MAX_H * 1))  # livre arabe déplié : couverture à gauche
        pages.append(front)
        for i in range(1, d.page_count):
            r, l = split_spread(render(d[i], MAX_H))
            pages += [r, l]
        pages.append(back)
        back_index = len(pages) - 1
    else:
        for i in range(d.page_count):
            pages.append(render(d[i], MAX_H))
        back_index = None
    od = os.path.join(OUT, slug)
    shutil.rmtree(od, ignore_errors=True)
    os.makedirs(os.path.join(od, "p"), exist_ok=True)
    os.makedirs(os.path.join(od, "t"), exist_ok=True)
    sizes = []
    color_pages = {0} | ({back_index} if back_index is not None else set())
    for n, im in enumerate(pages, start=1):
        im = fit(im, MAX_H)
        if (n - 1) not in color_pages:
            im = clean_gray(im)
        im.save(os.path.join(od, "p", f"{n:03d}.webp"), "WEBP", quality=Q_PAGE, method=4)
        fit(im, THUMB_H).save(os.path.join(od, "t", f"{n:03d}.webp"), "WEBP", quality=Q_THUMB, method=4)
        sizes.append([im.width, im.height])
    fit(pages[0], 900).save(os.path.join(od, "cover.webp"), "WEBP", quality=Q_COVER, method=6)
    if back_index is not None:
        fit(pages[back_index], 900).save(os.path.join(od, "back.webp"), "WEBP", quality=Q_COVER, method=6)
    shutil.copyfile(src, os.path.join(od, f"{slug}.pdf"))
    total = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(od) for f in fs)
    manifest.append({"slug": slug, "pageCount": len(pages), "offset": offset, "hasBack": back_index is not None,
                     "sizes": sizes, "pdfBytes": os.path.getsize(src)})
    print(f"{slug}: {len(pages)} pages, {total/1e6:.1f} MB", flush=True)

old = []
if os.path.exists(MANIFEST):
    old = [m for m in json.load(open(MANIFEST, encoding="utf-8")) if not any(m["slug"] == x["slug"] for x in manifest)]
json.dump(old + manifest, open(MANIFEST, "w", encoding="utf-8"), ensure_ascii=False)
