# Cahier des charges — version arabe (PDF)

Sources de deux PDF (A4, RTL) :

- `docs/cahier-des-charges-ar.pdf` : version complète pour l'équipe (38 pages) ;
- `docs/cahier-des-charges-ar-simple.pdf` : version non technique pour le porteur du projet et les partenaires (8 pages : couverture et 7 chapitres d'une page).

## Régénérer le PDF

Prérequis : Node.js, Google Chrome, Python avec `pypdf`.

```bash
cd docs/ar
npm install      # une seule fois (puppeteer-core, utilise le Chrome installé)
npm run build          # version complète     -> ../cahier-des-charges-ar.pdf
npm run build:simple   # version non technique -> ../cahier-des-charges-ar-simple.pdf
```

Variables utiles : `CHROME_PATH` (autre chemin de Chrome), `PYTHON` (autre interpréteur).

## Organisation

| Chemin | Rôle |
|---|---|
| `src/sections/NN-*.html` | Version complète : un fichier par chapitre, assemblés dans l'ordre des noms |
| `src/sections-simple/NN-*.html` | Version non technique : 7 chapitres d'une page (idée, fonctionnalités, maquettes, assistant, contenu, équipe et coût, décisions) |
| `src/style.css` | Charte (couleurs, typographie, tableaux, graphiques, Gantt, maquettes) |
| `src/cover.html`, `src/cover-simple.html` | Couvertures (rendues séparément, pleine page, sans pied de page) |
| `src/body.html` | Gabarit du corps (motifs SVG partagés) |
| `fonts/` | IBM Plex Sans Arabic, Amiri, Reem Kufi (licence OFL) |
| `build/build.mjs` | Rendu Chrome en deux passes : la 1re repère la page de chaque chapitre, la 2e remplit le sommaire |
| `build/pdf_tools.py` | Repérage des marqueurs `QQS##QQ` et fusion couverture + corps |

Une modification de fond (coûts, choix techniques, fonctionnalités) se reporte dans les deux dossiers de sections.

Pour ajouter un chapitre : créer `src/sections/NN-nom.html` (ou dans `sections-simple/`) avec `<span class="marker">QQSNNQQ</span>` et ajouter la ligne correspondante dans `00-toc.html`.

Les couleurs des graphiques (`#0b7d5b`, `#b47a1c`, `#3461b8`) ont été validées pour la séparation daltonienne et le contraste sur fond clair ; garder cet ordre si la palette évolue.
