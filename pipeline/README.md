# Pipeline de contenus du POC

Scripts Python qui ont produit les contenus de `site/content/` et `site/public/`. Ils sont à relancer si les sources changent.

Dépendances : `pip install requests beautifulsoup4 lxml pymupdf pillow numpy yt-dlp uharfbuzz fonttools opencv-python rembg`.

| Étape | Script | Entrée | Sortie |
|---|---|---|---|
| Articles « حراء » | `scrape_hiragate.py <out.json>` | API WordPress publique de hiragate.com | JSON brut |
| Articles « المحجة » | `scrape_mahajja.py <dossier>` | pages auteur d'almahajjafes.net | HTML bruts + `list.json` |
| Articles → blocs | `build_articles.py <dossier> <site/content/articles.json>` | les deux sources ci-dessus | articles dédoublonnés, versets balisés |
| Extraits d'articles | `excerpts.py <site/content/articles.json>` | `articles.json` | premier vrai paragraphe de chaque article (sans remerciements, formules d'ouverture ni début de liste) ; aucun texte rédigé |
| Vidéos | `build_videos.py <meta.jsonl> <site/content>` | `yt-dlp -O ...` sur la chaîne | `videos.json` (séries, axes) |
| Livres | `render_books.py <data> <site/public/kutub> <manifest.json>` | PDF scannés | pages WebP (doubles pages coupées au pli), vignettes, couvertures |
| Lecture visuelle | `crop_page.py` | PDF | recadrages pour transcrire colophons et sommaires |
| Nom calligraphié | `text_to_svg.py ArefRuqaa-Bold.ttf "الشاهد البو~شيخي" name-ruqaa.json --tighten=0.44 --features=ss01:1` | Aref Ruqaa Bold (Google Fonts) | tracés SVG mis en forme par HarfBuzz ; « ~ » rapproche « شيخي » de « البو » pour que le nom se lise d'un seul tenant |
| Photos | `grab_frames.py`, `cutout.py`, `crop_rename.py`, `finish.py` | vidéos YouTube | portraits détourés (`assets/photos/`) |
| Image de partage | `og_image.py <racine du dépôt>` | portrait, nom calligraphié, polices de `docs/ar/fonts` | `site/app/opengraph-image.png` (1200×630) |

Points de vigilance :

- **Livres en double page.** Sur un livre arabe déplié, la couverture est à gauche et la quatrième à droite. Dans les pages intérieures, la page de droite précède celle de gauche.
- **Pagination imprimée.** La correspondance avec les scans est codée dans `books.json` (`pageMap`). Le scan de «دراسات مصطلحية» omet des pages blanches, et celui de «مظاهر تكريم الإنسان» contient une double page scannée deux fois.
- **Caractères de polices de symboles.** Les articles contiennent des caractères à usage privé issus de polices de symboles Word (formules d'honneur). Ils sont convertis en texte dans `build_articles.py`.
