"""Image de partage (og:image, 1200×630) composée à partir des éléments du site.

Usage : python og_image.py <racine du dépôt>
Écrit site/app/opengraph-image.png (Next.js l'ajoute alors aux métadonnées de toutes les pages).
"""
import base64, json, pathlib, sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(sys.argv[1]).resolve()
site = root / "site"
name = json.loads((site / "content/name-ruqaa.json").read_text(encoding="utf-8"))
vb = " ".join(map(str, name["viewBox"]))
paths = "".join(f'<path d="{d}"/>' for d in name["paths"])
photo = base64.b64encode((site / "public/photos/interview-ink.webp").read_bytes()).decode()
fonts = root / "docs/ar/fonts"
font = lambda f: "data:font/ttf;base64," + base64.b64encode((fonts / f).read_bytes()).decode()

html = f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
@font-face {{ font-family: Amiri; src: url({font("Amiri-400.ttf")}); }}
@font-face {{ font-family: Plex; src: url({font("IBMPlexSansArabic-500.ttf")}); }}
* {{ margin: 0; box-sizing: border-box; }}
html {{ overflow: hidden; width: 1200px; height: 630px; }}
body {{ width: 1200px; height: 630px; background: #f3ead8; font-family: Plex; color: #1e1a14; overflow: hidden; position: relative; }}
.glow {{ position: absolute; width: 900px; height: 900px; left: 0; top: 0; transform: translate(-33%, -42%); border-radius: 50%;
  background: radial-gradient(closest-side, rgba(201,162,74,.28), transparent); }}
.text {{ position: absolute; right: 80px; top: 0; bottom: 0; width: 640px; display: flex; flex-direction: column; justify-content: center; }}
.eyebrow {{ font-size: 24px; color: #7f5a12; display: flex; align-items: center; gap: 14px; }}
.eyebrow::before {{ content: ""; width: 48px; height: 2px; background: #a8781e; }}
svg {{ width: 600px; height: auto; fill: #1e1a14; margin-top: 26px; }}
.lead {{ font-family: Amiri; font-size: 31px; line-height: 1.75; color: #4a4234; margin-top: 26px; }}
.url {{ margin-top: 30px; font-size: 22px; color: #1c4436; direction: ltr; text-align: right; }}
.arch {{ position: absolute; left: 80px; bottom: 0; width: 380px; height: 540px; border-radius: 999px 999px 0 0; overflow: hidden; background: #102a22; }}
.arch img {{ position: absolute; inset: 60px -30px 0 -30px; width: calc(100% + 60px); height: calc(100% - 60px); object-fit: cover; object-position: 46% 0; }}
.arch::after {{ content: ""; position: absolute; inset: auto 0 0 0; height: 35%; background: linear-gradient(to top, #102a22, transparent); }}
.ring {{ position: absolute; left: 66px; bottom: 0; width: 408px; height: 554px; border: 2px solid rgba(168,120,30,.45); border-bottom: 0; border-radius: 999px 999px 0 0; }}
</style></head><body>
<div class="glow"></div>
<div class="ring"></div>
<div class="arch"><img src="data:image/webp;base64,{photo}"></div>
<div class="text">
  <p class="eyebrow">المكتبة الرقمية</p>
  <svg viewBox="{vb}">{paths}</svg>
  <p class="lead">كتبه ومحاضراته ومقالاته في الدراسة المصطلحية والقرآن الكريم، في مكان واحد.</p>
  <p class="url">bouchikhi.vercel.app</p>
</div>
</body></html>"""

out = site / "app/opengraph-image.png"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium")
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.set_content(html, wait_until="networkidle")
    pg.evaluate("document.fonts.ready")
    pg.screenshot(path=str(out))
    b.close()
print(out, out.stat().st_size // 1024, "Ko")
