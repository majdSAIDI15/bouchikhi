"""Rend une page (ou une moitié de double page) d'un PDF pour lecture visuelle.

Usage: python crop_page.py <pdf> <page_index> <R|L|F> <out.jpg> [height] [y0 y1 fractions]
"""
import sys
import fitz
from PIL import Image

pdf, idx, side, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
H = int(sys.argv[5]) if len(sys.argv) > 5 else 1400
y0 = float(sys.argv[6]) if len(sys.argv) > 6 else 0.0
y1 = float(sys.argv[7]) if len(sys.argv) > 7 else 1.0
p = fitz.open(pdf)[idx]
r = p.rect
x0, x1 = 0, r.width
if side == "R":
    x0 = r.width * 0.5
elif side == "L":
    x1 = r.width * 0.5
clip = fitz.Rect(x0, r.height * y0, x1, r.height * y1)
z = H / clip.height
pix = p.get_pixmap(matrix=fitz.Matrix(z, z), clip=clip)
Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(out, quality=88)
print(out, pix.width, pix.height)
