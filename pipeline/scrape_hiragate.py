"""Récupère les articles du Dr. Bouchikhi sur hiragate.com via l'API WordPress publique."""
import json, sys, requests

H = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}
OUT = sys.argv[1]
IDS = [9354, 6278, 4927, 1439, 4692, 9433, 9242, 9217, 6187, 6098, 6027, 5970, 5825, 5464,
       5138, 4385, 4304, 4156, 4088, 4008, 3732, 3517, 3361, 3264, 3149, 2357, 1960, 1259, 20684]

first = requests.get(f"https://hiragate.com/wp-json/wp/v2/posts/{IDS[0]}", headers=H, timeout=60).json()
author = first["author"]
print("author id", author)

posts = []
page = 1
while True:
    r = requests.get("https://hiragate.com/wp-json/wp/v2/posts",
                     params={"author": author, "per_page": 100, "page": page,
                             "_fields": "id,date,link,title,content,excerpt,categories,tags"},
                     headers=H, timeout=90)
    if r.status_code != 200:
        break
    batch = r.json()
    if not batch:
        break
    posts += batch
    total_pages = int(r.headers.get("X-WP-TotalPages", "1"))
    if page >= total_pages:
        break
    page += 1

got = {p["id"] for p in posts}
for pid in IDS:
    if pid not in got:
        r = requests.get(f"https://hiragate.com/wp-json/wp/v2/posts/{pid}",
                         params={"_fields": "id,date,link,title,content,excerpt,categories,tags,author"},
                         headers=H, timeout=60)
        if r.status_code == 200:
            posts.append(r.json())
            print("added by id", pid, "author", r.json().get("author"))
        else:
            print("missing", pid, r.status_code)

json.dump(posts, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(posts), "posts")
for p in posts:
    print(p["id"], p["date"][:10], len(p["content"]["rendered"]), p["title"]["rendered"][:80])
