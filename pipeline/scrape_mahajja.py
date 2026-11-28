"""Télécharge la liste et les pages des articles du Dr. Bouchikhi sur almahajjafes.net (HTML brut)."""
import os, sys, time, json, requests
from bs4 import BeautifulSoup

H = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}
OUT = sys.argv[1]
os.makedirs(os.path.join(OUT, "pages"), exist_ok=True)

links = []
for n in range(1, 12):
    url = "https://almahajjafes.net/author/bouchikhi/" + (f"page/{n}/" if n > 1 else "")
    r = requests.get(url, headers=H, timeout=90)
    if r.status_code != 200:
        print("stop at page", n, r.status_code)
        break
    s = BeautifulSoup(r.text, "lxml")
    arts = s.select("article.post")
    if not arts:
        break
    for a in arts:
        h = a.select_one("h2 a, h3 a, .entry-title a")
        if not h:
            continue
        links.append({"id": a.get("id", "").replace("post-", ""), "url": h["href"], "title": h.get_text(" ", strip=True)})
    print("page", n, len(arts))
    time.sleep(0.5)

seen, uniq = set(), []
for l in links:
    if l["id"] not in seen:
        seen.add(l["id"]); uniq.append(l)
json.dump(uniq, open(os.path.join(OUT, "list.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(uniq), "unique articles")

for l in uniq:
    fp = os.path.join(OUT, "pages", f"{l['id']}.html")
    if os.path.exists(fp):
        continue
    for attempt in range(3):
        try:
            r = requests.get(l["url"].replace("http://", "https://"), headers=H, timeout=90)
            if r.status_code == 200:
                open(fp, "w", encoding="utf-8").write(r.text)
                break
        except Exception as e:
            print("retry", l["id"], type(e).__name__)
        time.sleep(2)
    time.sleep(0.4)
print("pages saved:", len(os.listdir(os.path.join(OUT, "pages"))))
