"""Met en forme un texte arabe avec HarfBuzz et exporte un SVG de contours (un <path> par glyphe, ordre de lecture).

Usage: python text_to_svg.py <font.ttf> "<ligne 1>|<ligne 2>" <out.svg|out.json> [--tighten=0.55]

- « | » sépare les lignes : elles sont alignées à droite (RTL) et empilées.
- « ~ » marque un point de jonction après une lettre non liante (ex. « البو~شيخي ») : --tighten=0.3 décale
  vers la droite (en em) la suite du mot, pour que « شيخي » vienne en cascade au-dessus de « البو » et que
  le mot se lise d'un seul tenant.
- --features=ss01:1 active une variante stylistique de la police.
"""
import json, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--"))
font_path, text, out = args
tighten = float(opts.get("tighten", 0))
# --features=calt:0,ss02:1 active ou coupe des fonctionnalités OpenType (ex. l'empilement contextuel calt).
FEATURES = {"kern": True, "liga": True}
for kv in filter(None, opts.get("features", "").split(",")):
    k, v = kv.split(":")
    FEATURES[k] = bool(int(v))

blob = hb.Blob.from_file_path(font_path)
face = hb.Face(blob)
font = hb.Font(face)
tt = TTFont(font_path)
gs = tt.getGlyphSet()
order = tt.getGlyphOrder()
upm = tt["head"].unitsPerEm


def bounds_of(name, dx, dy):
    bp = BoundsPen(gs)
    gs[name].draw(TransformPen(bp, (1, 0, 0, -1, dx, dy)))
    return bp.bounds


def shape_line(line):
    joins = []
    while "~" in line:
        joins.append(line.index("~"))
        line = line.replace("~", "", 1)
    buf = hb.Buffer()
    buf.add_str(line)
    buf.guess_segment_properties()
    hb.shape(font, buf, FEATURES)
    glyphs, x = [], 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        glyphs.append({"name": order[info.codepoint], "cluster": info.cluster, "x": x + pos.x_offset, "y": -pos.y_offset})
        x += pos.x_advance
    # Resserre l'espace après une lettre non liante au milieu d'un mot : les glyphes logiquement
    # après elle (donc à sa gauche) sont décalés vers la droite.
    for j in joins:
        word_end = line.find(" ", j)
        for g in glyphs:
            if g["cluster"] >= j and (word_end < 0 or g["cluster"] < word_end):
                g["x"] += tighten * upm
    paths = []
    for g in glyphs:
        pen = SVGPathPen(gs)
        gs[g["name"]].draw(TransformPen(pen, (1, 0, 0, -1, g["x"], g["y"])))
        d = pen.getCommands()
        if d:
            paths.append({"cluster": g["cluster"], "x": g["x"], "y": g["y"], "name": g["name"], "bounds": bounds_of(g["name"], g["x"], g["y"])})
    return paths


lines = [shape_line(l) for l in text.split("|")]
# Alignement à droite et empilement : chaque ligne est placée sous la précédente avec un léger chevauchement.
out_paths, cursor_y, right = [], 0, max(max(p["bounds"][2] for p in L) for L in lines)
for n, L in enumerate(lines):
    minx = min(p["bounds"][0] for p in L)
    maxx = max(p["bounds"][2] for p in L)
    top = min(p["bounds"][1] for p in L)
    bottom = max(p["bounds"][3] for p in L)
    dx = right - maxx
    dy = 0 if n == 0 else cursor_y - top + upm * float(opts.get("leading", 0.05))
    for p in sorted(L, key=lambda p: p["cluster"]):
        pen = SVGPathPen(gs)
        gs[p["name"]].draw(TransformPen(pen, (1, 0, 0, -1, p["x"] + dx, p["y"] + dy)))
        b = p["bounds"]
        out_paths.append({"d": pen.getCommands(), "bounds": (b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy)})
    cursor_y = bottom + dy

xs = [p["bounds"][0] for p in out_paths] + [p["bounds"][2] for p in out_paths]
ys = [p["bounds"][1] for p in out_paths] + [p["bounds"][3] for p in out_paths]
minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
pad = upm * 0.04
vb = [round(minx - pad), round(miny - pad), round(maxx - minx + 2 * pad), round(maxy - miny + 2 * pad)]
res = {"viewBox": vb, "paths": [p["d"] for p in out_paths]}
if out.endswith(".json"):
    json.dump(res, open(out, "w", encoding="utf-8"))
else:
    body = "".join(f'<path d="{d}"/>' for d in res["paths"])
    open(out, "w", encoding="utf-8").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, vb))}">{body}</svg>')
print(out, "glyph paths:", len(out_paths), "viewBox", vb)
