# منصة الدكتور الشاهد البوشيخي — POC

Proof of concept statique de la plateforme décrite dans `../docs/cahier-des-charges.md`.
Interface 100 % arabe (RTL), sans serveur, sans base de données, sans assistant IA (le module «اسأل» est présenté comme « قريبًا »).

## Lancer en local

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # génère le site statique dans out/
npx serve out        # sert le build comme en production
```

`npm run build` exécute aussi :

- `prebuild` : `scripts/build-search.mjs` génère les index de recherche dans `public/search/` ;
- `postbuild` : `scripts/flatten-segments.mjs` ajoute les fichiers de préchargement attendus par le routeur client.

## Déployer sur Vercel

1. Pousser ce dossier `site/` dans un dépôt GitHub.
2. Sur Vercel : *Add New → Project*, importer le dépôt (Root Directory : `site` si le dépôt contient tout le projet).
3. Garder les réglages détectés (Framework : Next.js, commande : `npm run build`). Aucune variable d'environnement.

Alternative sans GitHub : `npx vercel` depuis ce dossier.

Le site est un export statique (`output: "export"`) : 256 pages HTML, environ 70 Mo, dont 65 Mo de pages de livres et de PDF.

## Contenus (`content/`)

| Fichier | Contenu | Origine |
|---|---|---|
| `books.json` | 8 livres : colophon, sommaire, 4e de couverture, table de pagination | transcription des scans (`../data/*.pdf`) |
| `scans.json` | nombre de pages et dimensions des scans | `../pipeline/render_books.py` |
| `videos.json` | 105 vidéos, 12 séries, 8 axes | `../pipeline/build_videos.py` (yt-dlp) |
| `articles.json` | 124 articles en blocs (paragraphes, intertitres, versets) | `../pipeline/scrape_*.py` puis `build_articles.py` |
| `bio.json` | biographie, frise, fonctions, bibliographie | site de la fondation «مبدع» et 4e de couverture |
| `quotes.json` | citations **textuelles** de l'accueil, avec leur source exacte | articles et 4es de couverture |
| `paths.json` | parcours thématiques de l'accueil | éditorial |
| `photo-sources.json` | provenance de chaque photo | `../assets/photos/sources.json` |

Les pages des livres sont dans `public/kutub/<slug>/` : `p/` pour les pages, `t/` pour les vignettes, plus la couverture, le dos et le PDF d'origine. Les photos détourées sont dans `public/photos/`.

## Points d'architecture

- Next.js 16 (App Router, export statique), React 19.3, Tailwind CSS 4.
- Animations : Motion (composants), GSAP (tracé du nom, frise, défilement horizontal), Lenis (défilement fluide, désactivé dans la liseuse), View Transitions natives (transition couverture → fiche).
- Recherche : MiniSearch côté client avec normalisation de l'arabe (`lib/arabic.ts`) : ignore tashkeel et tatweel, unifie أ/إ/آ/ا, ى/ي et ة/ه, tolère les fautes de frappe, recherche exacte entre guillemets. Deux index : un léger pour la palette Ctrl+K (34 Ko compressé), un plein texte au paragraphe pour `/bahth/` (environ 820 Ko compressé, chargé à la demande).
- Reprise de lecture et d'écoute, et préférences de lecture : `localStorage`, sans compte.
- Ancres permanentes : `#page-45` pour une page imprimée d'un livre, `#scan-12` pour une page du scan, `#p-7` pour un paragraphe d'article, `?t=754` pour une seconde de vidéo.
