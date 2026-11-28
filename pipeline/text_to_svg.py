"""Met en forme un texte arabe avec HarfBuzz et exporte un SVG de contours (un <path> par glyphe, ordre de lecture).

Usage: python text_to_svg.py <font.ttf> "<texte>" <out.svg|out.json>
"""
import json, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

font_path, text, out = sys.argv[1], sys.argv[2], sys.argv[3]
blob = hb.Blob.from_file_path(font_path)
face = hb.Face(blob)
font = hb.Font(face)
buf = hb.Buffer()
buf.add_str(text)
buf.guess_segment_properties()
hb.shape(font, buf, {"kern": True, "liga": True})

tt = TTFont(font_path)
gs = tt.getGlyphSet()
order = tt.getGlyphOrder()
upm = tt["head"].unitsPerEm

x = 0
paths = []
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    name = order[info.codepoint]
    pen = SVGPathPen(gs)
    # y inversé pour SVG
    tp = TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset))
    gs[name].draw(tp)
    d = pen.getCommands()
    if d:
        bp = BoundsPen(gs)
        gs[name].draw(TransformPen(bp, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset)))
        paths.append({"d": d, "cluster": info.cluster, "bounds": bp.bounds})
    x += pos.x_advance

xs = [p["bounds"][0] for p in paths] + [p["bounds"][2] for p in paths]
ys = [p["bounds"][1] for p in paths] + [p["bounds"][3] for p in paths]
minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
pad = upm * 0.04
vb = [round(minx - pad), round(miny - pad), round(maxx - minx + 2 * pad), round(maxy - miny + 2 * pad)]
# HarfBuzz rend les glyphes RTL dans l'ordre visuel (gauche->droite) ; on trie par cluster pour l'ordre de lecture
paths.sort(key=lambda p: p["cluster"])
res = {"viewBox": vb, "paths": [p["d"] for p in paths]}
if out.endswith(".json"):
    json.dump(res, open(out, "w", encoding="utf-8"))
else:
    body = "".join(f'<path d="{d}"/>' for d in res["paths"])
    open(out, "w", encoding="utf-8").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, vb))}">{body}</svg>')
print(out, "glyph paths:", len(paths), "viewBox", vb)
