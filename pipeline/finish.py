"""Trim cutout to alpha bbox, resize, export color + ink-duotone WebP with grain."""
import sys, os, random
from PIL import Image, ImageOps, ImageFilter, ImageChops
src_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
INK, PAPER = (16, 42, 34), (243, 234, 216)   # vert-encre profond / ivoire papier
def grain(size, amount=18, seed=7):
    random.seed(seed)
    g = Image.effect_noise(size, amount).convert("L")
    return g
for f in sorted(os.listdir(src_dir)):
    if not f.endswith(".png"): continue
    name = f[:-4]
    im = Image.open(os.path.join(src_dir, f)).convert("RGBA")
    a = im.getchannel("A")
    # clean faint halo
    a = a.point(lambda v: 0 if v < 10 else v)
    im.putalpha(a)
    bbox = a.getbbox()
    if not bbox: continue
    im = im.crop(bbox)
    maxh = 1600
    if im.height > maxh:
        im = im.resize((round(im.width * maxh / im.height), maxh), Image.LANCZOS)
    im.save(os.path.join(out_dir, f"{name}.webp"), "WEBP", quality=84, method=6)
    # duotone
    rgb = im.convert("RGB"); alpha = im.getchannel("A")
    lum = ImageOps.autocontrast(ImageOps.grayscale(rgb), cutoff=1)
    # grain ajouté en CSS côté site
    duo = ImageOps.colorize(lum, black=INK, white=PAPER, mid=(120, 128, 108))
    duo.putalpha(alpha)
    duo.save(os.path.join(out_dir, f"{name}-ink.webp"), "WEBP", quality=84, method=6)
    print(name, im.size, os.path.getsize(os.path.join(out_dir, f"{name}.webp")) // 1024, "KB")
