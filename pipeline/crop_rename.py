import sys, os
from PIL import Image
cut, dst = sys.argv[1], sys.argv[2]
# name -> (new name, keep-region as fractions x0,y0,x1,y1 of full frame)
plan = {
 "black_hd":         ("portrait-black",   (0.08, 0, 1, 1)),
 "teach_zellige":    ("teaching-zellige", (0, 0, 1, 1)),
 "hand_raised":      ("gesture-raised",   (0, 0, 1, 1)),
 "hand_point":       ("gesture-point",    (0, 0, 1, 1)),
 "brown_open":       ("brown-open",       (0, 0, 1, 1)),
 "interview_smile":  ("interview",        (0, 0, 1, 1)),
 "era_90s_a":        ("era-1990s",        (0, 0, 1, 0.62)),
 "era_1995":         ("era-1995",         (0, 0, 1, 0.78)),
 "era_2001_library": ("era-2001",         (0, 0, 1, 1)),
 "grey_hat":         ("grey-cap",         (0, 0, 1, 0.80)),
 "pink_speaking":    ("podium",           (0, 0, 1, 1)),
 "recent_portrait":  ("recent",           (0, 0, 1, 0.49)),
}
for src, (new, (x0, y0, x1, y1)) in plan.items():
    im = Image.open(os.path.join(cut, src + ".png")).convert("RGBA")
    W, H = im.size
    mask = Image.new("L", im.size, 0)
    mask.paste(255, (int(x0*W), int(y0*H), int(x1*W), int(y1*H)))
    a = Image.composite(im.getchannel("A"), Image.new("L", im.size, 0), mask)
    im.putalpha(a)
    im.save(os.path.join(dst, new + ".png")); print(src, "->", new)
