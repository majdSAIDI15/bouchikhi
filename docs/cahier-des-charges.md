# Cahier des charges — Plateforme numérique du Dr. Al-Chahid Al-Bouchikhi

## منصة الدكتور الشاهد البوشيخي

| | |
|---|---|
| Version | 0.1 (brouillon) |
| Date | 17 novembre 2026 |
| Statut | À valider par le porteur du projet |

---

## 0. Synthèse

**Le projet.** Il s'agit de créer une plateforme web de référence qui rassemble l'œuvre du Dr. Al-Chahid Al-Bouchikhi : ses conférences (محاضرات), ses livres (كتب) et ses articles (مقالات). La plateforme doit rendre cette œuvre agréable à lire, à écouter, à chercher et à citer. Elle inclura un assistant IA alimenté **exclusivement** par ses écrits et ses conférences. On pourra lui poser des questions en langage naturel et il répondra avec des sources. Chaque source renverra à la page exacte du livre ou à la minute exacte de la conférence.

**L'ambition.** Le résultat doit être une bibliothèque numérique arabe au niveau des meilleurs produits éditoriaux, et non un simple site vitrine. Visuel, fonctionnement et expérience utilisateur sont tous concernés par cette exigence.

**Décisions structurantes proposées**

| Sujet | Proposition |
|---|---|
| Langue | Arabe uniquement à ce stade (RTL). Pas d'interface en français ni en anglais. |
| Stack web | Next.js + TypeScript + Tailwind, avec Payload CMS intégré et PostgreSQL |
| Recherche | Meilisearch (plein texte, arabe normalisé) + pgvector (recherche par le sens) |
| IA | RAG hybride, Claude Haiku 5.5 pour les réponses (Qwen en alternative), citations obligatoires |
| Vidéo | YouTube (lecteur léger) au départ, hébergement dédié possible ensuite |
| Assistant | Il parle **de** l'œuvre du Dr. Bouchikhi, et non **à sa place** (voir §6.1). |
| Chemin critique | La numérisation et la relecture des contenus, plus que le code |

---

## 1. Contexte et objectifs

### 1.1 Contexte

Le Dr. Al-Chahid Al-Bouchikhi est un savant marocain. C'est une figure majeure de la **الدراسة المصطلحية**, l'étude des concepts et des termes du Coran et de la tradition savante arabo-musulmane. Son œuvre est aujourd'hui vraisemblablement dispersée entre livres imprimés, vidéos sur plusieurs chaînes et articles de revues. Aucun lieu ne permet aujourd'hui de la parcourir dans son ensemble, d'y chercher un passage ou de la citer précisément. L'inventaire du §2 permettra de confirmer cet état des lieux.

> L'entourage du Dr. Bouchikhi fournira et validera les éléments biographiques et la liste des œuvres. Ce document n'en fixe aucun.

### 1.2 Objectifs

1. **Rassembler.** Toutes les œuvres sont accessibles en un seul lieu.
2. **Rendre lisible.** La lecture sur le web est confortable, y compris sur mobile, et ne passe pas par un PDF. Les conférences s'écoutent ou se regardent avec leur transcription.
3. **Rendre trouvable.** N'importe quel passage se retrouve en quelques secondes : par mot, par sens et, en V2, par racine.
4. **Rendre citable.** Chaque paragraphe et chaque minute ont un lien permanent et une référence prête à copier.
5. **Faire dialoguer.** On pose une question en langage naturel et on obtient une réponse fidèle, sourcée et vérifiable.
6. **Durer.** Les formats sont ouverts, les contenus versionnés et archivés. La plateforme ne dépend d'aucun service irremplaçable.

### 1.3 Publics cibles

| Profil | Besoins | Conséquences pour le produit |
|---|---|---|
| Étudiant ou chercheur (master, doctorat, études islamiques, linguistique) | Trouver un passage, le citer avec précision, suivre un concept | Recherche avancée, fonction « citer », liens permanents |
| Enseignant ou universitaire | Avoir une vue d'ensemble de l'œuvre et des références fiables | Bibliographie exportable, filtres |
| Grand public arabophone | Écouter des conférences, découvrir l'œuvre | Mobile d'abord, mode audio, parcours guidés |
| Équipe éditoriale | Publier, corriger, superviser l'IA | Back-office simple, outils de relecture |

### 1.4 Hors périmètre (V1)

- Application mobile native. Le site sera une PWA installable.
- Forum ou commentaires publics.
- Interfaces dans d'autres langues (français, anglais) et traduction des livres.
- Fatwas ou consultations personnelles via l'assistant.
- Vente ou paiement.

---

## 2. Prérequis bloquants (avant tout développement)

1. **Inventaire du corpus,** tenu dans un tableur partagé. Pour chaque œuvre, il indique :
   - le titre, le type, l'année et la source ;
   - le format disponible : fichier Word ou InDesign de l'éditeur, PDF texte, PDF scanné, imprimé seul, vidéo ou audio ;
   - la priorité.

   Cet inventaire détermine tout le planning. Vingt livres scannés ou vingt livres au format Word, c'est plusieurs mois d'écart.
2. **Un référent scientifique désigné,** idéalement un proche disciple du Dr. Bouchikhi. Il valide les contenus, les transcriptions et le comportement de l'assistant.

---

## 3. Principes d'expérience utilisateur

1. **Le texte d'abord.** Le texte est au centre : typographie arabe soignée et aucun élément qui distrait de la lecture.
2. **Tout est adressable et citable.** Chaque livre, chapitre et paragraphe a une URL stable, de même que chaque conférence à la seconde près.
3. **La source est toujours à un clic.** Une réponse de l'IA ou un résultat de recherche ouvre l'endroit exact : page surlignée, ou vidéo calée sur la phrase.
4. **Continuité.** On reprend une lecture ou une écoute là où on l'a laissée, sur n'importe quel appareil.
5. **Mobile d'abord, réseau modeste.** La conception vise un smartphone milieu de gamme en 4G au Maroc.
6. **Sobriété respectueuse.** Ni publicité, ni gamification, ni fenêtres surgissantes. Les animations restent discrètes et servent la compréhension.
7. **Accessibilité.** Conformité WCAG 2.2 AA, lecteurs d'écran en arabe, navigation complète au clavier.
8. **L'arabe est natif, pas traduit.** Le RTL est pensé dès la maquette : icônes directionnelles, chiffres, mélange arabe-latin. On ne « retourne » pas une interface après coup.

---

## 4. Direction artistique et design system

### 4.1 Intention

Le concept proposé s'appelle **« مجلس العلم — le cabinet de lecture »**. Il s'agit de l'atmosphère d'une bibliothèque savante marocaine, réinterprétée de façon contemporaine. Elle repose sur un papier chaud, une encre profonde et beaucoup d'espace. L'héritage marocain (zellige, calligraphie maghrébine) apparaît par touches, jamais en décor chargé.

Deux ou trois pistes de moodboard seront soumises au porteur du projet avant toute maquette.

### 4.2 Fondations (proposition à affiner en phase design)

| Élément | Proposition |
|---|---|
| Couleurs | Fond ivoire chaud (papier), texte noir-brun (encre), accent principal vert profond (référence aux zelliges), accent ocre ou or réservé aux détails. Le mode sombre est conçu spécifiquement, pas obtenu par inversion. |
| Typographie arabe de lecture | Un Naskh de lecture longue (Noto Naskh Arabic ou Amiri), choisi après des tests de lisibilité à trois tailles |
| Typographie arabe des titres | Un Kufi ou Naskh de caractère, par exemple Reem Kufi ou une fonte commerciale sous licence. Une calligraphie maghrébine est à explorer pour le logotype uniquement. |
| Typographie d'interface | IBM Plex Sans Arabic et IBM Plex Sans, pour une cohérence entre arabe et latin |
| Texte coranique | Une fonte coranique dédiée, par exemple les polices KFGQPC. Il faut vérifier la riwaya utilisée dans les ouvrages (ورش ou حفص). |
| Motifs | Géométrie de zellige générée en SVG, à faible contraste, pour les séparateurs, les états de chargement et les en-têtes de section |
| Icônes | Un seul jeu d'icônes linéaires (par exemple Lucide), avec des variantes RTL pour les flèches |
| Mouvement | Transitions courtes (150 à 250 ms) et respect de `prefers-reduced-motion` |
| Photographie | Portraits et photos de conférences de qualité, avec un traitement colorimétrique unifié |

### 4.3 Livrables design

- Un design system dans Figma : tokens, composants et états, en RTL, en mode clair et sombre.
- Des maquettes haute fidélité de chaque gabarit, en version mobile et desktop.
- Un prototype interactif des quatre parcours clés : lire, écouter, chercher, interroger l'assistant.
- Des tests utilisateurs avec 5 à 8 personnes (étudiants et grand public), d'abord sur le prototype, puis sur la bêta.
- Des tokens exportés vers le code (variables CSS/Tailwind), qui constituent la source de vérité unique.

---

## 5. Périmètre fonctionnel

Les priorités sont notées ainsi : **MVP** pour le lancement public, **V1** pour la phase qui suit le lancement, **V2** pour la suite.

### 5.1 Arborescence

```
الرئيسية     Accueil
السيرة       Biographie et parcours
المحاضرات    Conférences (vidéo et audio)
الكتب        Bibliothèque et liseuse
المقالات     Articles
المصطلحات    Concepts (V2)
اسأل         Assistant IA
البحث        Recherche (accessible depuis toutes les pages)
حسابي        Espace personnel (V1)
عن المنصة    À propos, mentions légales, contact
```

### 5.2 Accueil (MVP)

- Une ouverture forte : une citation choisie du Dr. Bouchikhi (en rotation éditoriale), un portrait, et un accès direct à « اسأل » et à la recherche.
- Les dernières conférences ajoutées, les livres mis en avant et un article récent.
- Des **parcours thématiques** éditorialisés, par exemple « مدخل إلى الدراسة المصطلحية ». Chaque parcours est une sélection ordonnée de conférences et de chapitres.
- Un bloc « Reprendre » qui affiche la dernière lecture ou écoute de l'utilisateur.

### 5.3 Biographie (MVP)

- Un récit biographique et une frise chronologique interactive : formation, enseignement, institutions, publications.
- Une bibliographie complète, exportable aux formats BibTeX et RIS (V1).

### 5.4 Conférences (MVP, puis V1)

**Catalogue**
- Affichage en grille ou en liste, avec des filtres : thème, série, année, lieu, durée, présence d'une transcription.
- Tri par date d'ajout, par popularité ou par ordre chronologique.

**Page d'une conférence**
- Un lecteur vidéo YouTube allégé, qui ne se charge qu'au clic.
- Un mode « audio seul » (V1), via un fichier audio hébergé. Il économise les données et permet l'écoute écran éteint, ce qu'un lecteur YouTube intégré ne permet pas.
- Une **transcription synchronisée** (V1) :
  - la phrase en cours est surlignée ;
  - cliquer sur une phrase cale la vidéo à cet endroit ;
  - on peut chercher dans la transcription.
- Un sommaire horodaté par chapitres, le réglage de la vitesse (0,75× à 2×) et la reprise automatique.
- Le partage d'un lien horodaté et la citation d'un extrait (texte et lien à la seconde).
- Un résumé et des points clés, générés par IA puis validés par le référent, et signalés comme tels.
- Des conférences liées, par thème ou par concept.
- Un flux RSS de podcast (V1).

### 5.5 Bibliothèque et liseuse (MVP) — le cœur du produit

**Catalogue.** Chaque livre a une couverture et une fiche (résumé, année, éditeur, sommaire, nombre de pages). Le PDF peut être proposé en téléchargement.

**Liseuse web**
- Elle affiche du vrai texte et non un PDF : le contenu s'adapte à l'écran, se sélectionne et s'indexe.
- Les réglages sont mémorisés : taille de police, interligne, largeur de colonne, thème clair, sépia ou nuit.
- Un sommaire latéral et une barre de progression.
- La **pagination de l'édition imprimée** est affichée en marge (« ص ٤٥ ») pour qu'on puisse citer cette édition.
- Les notes de bas de page s'ouvrent en surimpression et sont aussi regroupées en fin de chapitre.
- Les versets coraniques ont une fonte dédiée et leur référence سورة / آية s'affiche au survol. Les hadiths et les citations ont un style distinct.
- Un bouton « Voir la page originale » (V1) affiche le scan à côté du texte, pour la confiance et la vérification.
- Surlignages, notes personnelles et marque-pages (V1) : synchronisés avec un compte, stockés localement sinon.
- Un bouton « Citer » produit une référence formatée (auteur, titre, éditeur, année, page) avec un lien permanent vers le paragraphe.
- La lecture hors ligne d'un livre (V2, via la PWA).

### 5.6 Articles (MVP)

Les articles utilisent le même moteur de lecture que les livres. Ils affichent les métadonnées de leur publication d'origine (revue, numéro, année) et un temps de lecture estimé.

### 5.7 Recherche (MVP, puis V1 et V2)

- Une barre de recherche accessible partout (raccourci Ctrl+K ou ⌘K). Les résultats s'affichent instantanément, groupés par type : livres, conférences, articles.
- Une **normalisation de l'arabe** :
  - le تشكيل et le تطويل sont ignorés ;
  - أ / إ / آ / ا sont unifiés, de même que ى / ي et ة / ه ;
  - les fautes de frappe sont tolérées.
- Chaque résultat affiche un extrait surligné et un lien direct vers le paragraphe ou vers la seconde exacte.
- Des filtres par type, par œuvre, par thème et par période.
- La recherche exacte entre guillemets.
- La **recherche par le sens** (V1), qui utilise les mêmes index que l'assistant.
- La **recherche par racine** (بحث بالجذر, V2). Par exemple, ص-ل-ح trouve صلح، إصلاح، صالح… Elle s'appuie sur un analyseur morphologique (par exemple CAMeL Tools). Elle est particulièrement pertinente pour l'œuvre d'un spécialiste des concepts.

### 5.8 Assistant « اسأل »

Voir le §6.

### 5.9 Espace personnel (V1)

- Connexion sans mot de passe (lien magique par e-mail) ou avec Google.
- La progression, les marque-pages, les surlignages, les notes et l'historique des conversations sont synchronisés.
- Les notes s'exportent en Markdown ou en PDF.
- Sans compte, tout fonctionne avec un stockage local.

### 5.10 Concepts — المصطلحات (V2)

C'est la fonctionnalité qui fait écho à l'œuvre elle-même. Chaque concept étudié par le Dr. Bouchikhi a sa fiche, avec :
- la ou les définitions qu'il en donne ;
- ses occurrences dans les livres et les conférences ;
- les concepts liés, avec une navigation sous forme de graphe.

Les fiches reposent sur un travail éditorial du référent scientifique. L'IA propose des candidats, que des humains valident.

### 5.11 Back-office (MVP)

- **Gestion des contenus :** conférences, livres, chapitres, articles, thèmes, séries, parcours et citations de l'accueil. Chaque contenu a un statut brouillon ou publié et un historique de versions.
- **Établi de relecture.** Pour un livre, il affiche le scan de la page à côté du texte issu de l'OCR. Pour une conférence, il associe l'audio et la transcription. Chaque page ou segment a un statut : à relire, relu, validé.
- **Suivi du pipeline :** l'état de chaque œuvre (OCR, relecture, indexation, embeddings).
- **Supervision de l'assistant :**
  - le journal des questions, anonymisé ;
  - les réponses mal notées par les utilisateurs ;
  - les questions restées sans réponse, qui servent à améliorer le corpus ou les consignes de l'assistant.
- **Rôles :** administrateur, éditeur, relecteur, référent scientifique.

### 5.12 Langue

- Interface et contenus en arabe uniquement (RTL). Le français et l'anglais ne sont pas prévus pour le moment.
- Les textes de l'interface sont regroupés dans un fichier à part, ce qui n'empêche pas d'ajouter une langue plus tard.

---

## 6. Assistant IA « اسأل » — spécification détaillée

### 6.1 Positionnement — décision du porteur du projet

L'idée initiale est de poser des questions « comme si on les posait au Dr. Bouchikhi lui-même ». C'est le point le plus sensible du projet, pour deux raisons :
- un modèle de langage peut produire une phrase plausible que le savant n'a jamais prononcée. Formulée à la première personne, cette phrase lui serait attribuée ;
- dans un contexte religieux et scientifique, une seule attribution erronée, reprise sur les réseaux sociaux, peut nuire durablement à sa réputation et à celle du projet.

| Option | Description | Avis |
|---|---|---|
| **A. Assistant de l'œuvre (recommandé)** | Il répond à la troisième personne : « يرى الدكتور البوشيخي في كتابه… ». Il cite ses phrases **mot pour mot** et renvoie toujours à la source. | Fidèle, vérifiable et défendable. La « voix » du savant est préservée par ses citations exactes. |
| B. Voix à la première personne | « أرى أن… » : l'assistant simule le savant. | Envisageable uniquement avec une mention permanente « ذكاء اصطناعي — ليس كلام الدكتور مباشرة » et des citations toujours obligatoires. Déconseillé. |

Une règle s'applique dans les deux cas : **aucune réponse sans source dans le corpus.** Si l'œuvre ne traite pas la question, l'assistant le dit.

### 6.2 Corpus

- Seuls les contenus validés entrent dans le corpus : livres et articles relus, transcriptions relues. L'assistant n'utilise pas le web. Il ne présente pas non plus les connaissances générales du modèle comme l'avis du savant.
- Chaque fragment indexé garde ses métadonnées :
  - pour un écrit : œuvre, chapitre, page imprimée, paragraphe ;
  - pour une conférence : conférence, horodatages de début et de fin ;
  - dans tous les cas : date et thème.
- Les versets coraniques cités sont vérifiés automatiquement contre un texte de référence (par exemple Tanzil), afin de détecter les erreurs d'OCR ou de transcription.

### 6.3 Indexation

1. **Découpage selon la structure.** Les livres sont découpés par chapitre, puis par section, puis par paragraphes. Les fragments font environ 300 à 800 tokens, avec un léger chevauchement. Les conférences sont découpées par chapitre ou par thème, avec leurs horodatages.
2. **Contextualisation.** Chaque fragment est précédé d'une courte phrase qui le situe : œuvre, chapitre, sujet. Claude Haiku 5.5 génère ces phrases une seule fois, en traitement par lots. Cette technique, dite *contextual retrieval*, réduit sensiblement les échecs de recherche.
3. **Double index.**
   - Un index de vecteurs (embeddings multilingues performants en arabe, choisis après un banc d'essai) stocké dans pgvector.
   - Un index lexical (BM25) pour les termes exacts, les concepts et les noms propres.

### 6.4 Pipeline de réponse

```
Question (arabe classique ou darija)
  → Analyse (Claude Haiku 5.5) : langue, nature de la question, hors sujet ou non,
    reformulation en arabe classique + 2 à 3 variantes de requête
  → Recherche hybride (vecteurs + BM25) → environ 50 candidats
  → Re-classement (reranker multilingue) → 8 à 12 fragments retenus
  → Génération (Claude Haiku 5.5) avec la fonctionnalité Citations de l'API Anthropic :
    chaque affirmation est rattachée au fragment exact qui la fonde,
    puis notre code vérifie que chaque citation correspond à un fragment récupéré
  → Contrôle : une réponse sans citation est remplacée par un message d'abstention
  → Affichage en streaming + sources cliquables
```

- L'assistant répond en arabe classique, même si la question est posée en darija. Les passages cités restent mot pour mot.
- Il garde la mémoire de la conversation : une question de suivi est reformulée en question autonome avant la recherche.
- Les consignes système stables sont mises en cache (*prompt caching*) pour réduire le coût et la latence.
- Les refus du modèle (`stop_reason: refusal`) sont gérés avec un repli automatique et un message clair à l'utilisateur.

### 6.5 Interface

- Une page dédiée et un accès rapide depuis toutes les pages.
- Un bouton « Interroger ce livre / cette conférence » qui limite la recherche à une seule œuvre.
- Des questions suggérées par thème, pour aider à démarrer.
- La réponse s'affiche en streaming, avec des appels de citation [١] [٢]. Pendant l'attente, un indicateur de progression s'affiche (« recherche dans 12 sources… »).
- Un **panneau des sources** présente, pour chaque source, l'extrait, l'œuvre et la page ou la minute. Un clic ouvre la liseuse sur le passage surligné, ou la vidéo calée sur la bonne seconde.
- Des boutons pour copier, partager la conversation par lien, et donner un avis 👍 ou 👎. Un avis négatif demande un motif : inexact, source erronée ou incomplet.
- Un bandeau court et permanent explique la nature de l'outil et invite à vérifier dans la source.

### 6.6 Garde-fous

- Les demandes de fatwa personnelle, les questions de politique d'actualité et les sujets étrangers à l'œuvre reçoivent une réponse type, courtoise, avec une orientation vers une ressource adaptée.
- **Aucune citation ni référence inventée.** Les citations sont produites par l'API à partir des fragments fournis. Le modèle ne les rédige jamais lui-même.
- Protection contre les abus :
  - une limite de requêtes par IP ou par compte (par exemple 20 par jour sans compte) ;
  - Cloudflare Turnstile contre les robots ;
  - un plafond budgétaire mensuel avec alerte.
- Le texte des questions est traité comme une donnée, jamais comme une consigne (protection contre l'injection d'instructions).
- Confidentialité :
  - les questions sont journalisées sans données personnelles ;
  - leur durée de conservation est définie ;
  - la politique de confidentialité indique que les questions sont traitées par un fournisseur d'IA.

### 6.7 Évaluation (condition de mise en ligne)

- **Jeu de référence.** Il compte 150 à 200 questions rédigées avec le référent scientifique. Il mélange questions faciles et difficiles, questions pièges hors corpus, et questions en darija. Chaque question est accompagnée des sources attendues.
- **Mesures :**
  - le rappel de la recherche : la bonne source figure-t-elle parmi les 10 premiers fragments ?
  - la fidélité de la réponse aux sources ;
  - l'exactitude des citations ;
  - le taux d'abstention correcte sur les questions pièges.
- **Notation.** La notation est automatisée par un modèle évaluateur (*LLM-juge*), complétée par la revue humaine d'un échantillon par le référent.
- **Seuils de lancement proposés :**
  - aucune citation inventée ;
  - au moins 90 % de réponses jugées fidèles ;
  - au moins 90 % d'abstentions correctes hors corpus.
- **Ré-exécution.** L'évaluation est relancée automatiquement à chaque modification : consignes, modèle, découpage ou embeddings.
- **Traçage.** Chaque requête est tracée avec Langfuse : fragments récupérés, réponse, coût et latence.

### 6.8 Modèles : trois options selon le volume

L'assistant n'a pas besoin du modèle le plus puissant. Dans un RAG, la qualité vient surtout de la recherche des bons passages ; le modèle reformule et cite des extraits qu'on lui fournit. On retient donc un modèle léger, derrière une couche indépendante du fournisseur : changer de modèle se fait dans la configuration, sans réécrire l'assistant.

| Option | Quand | Pour | Limites |
|---|---|---|---|
| **Claude Haiku 5.5** (`claude-haiku-5-5`) — option principale | Dès le lancement | Le moins cher : 0,10 $ / 0,50 $ par million de tokens, soit ≈ 0,002 $ la question et ≈ 20 $ pour 10 000 questions. Citations intégrées, prompt caching, traitement par lots. Un seul modèle pour toutes les étapes (analyse, contextualisation, réponse) : un compte, une facture. Rapide. | Qualité de l'arabe classique à confirmer par l'évaluation. Dépendance à un fournisseur, atténuée par la couche indépendante. |
| **Qwen** (Alibaba) — alternative | Si Haiku n'atteint pas les seuils, ou pour diversifier | Très bon en langues autres que l'anglais, dont l'arabe. Coût proche : ≈ 17 $ (Qwen Flash) à ≈ 45 $ (Qwen Plus) pour 10 000 questions. Modèles ouverts (Apache 2.0) : la même famille peut ensuite être auto-hébergée sans changer de comportement. Disponible chez Alibaba Cloud ou Together. | Pas de Citations intégrées (notre propre vérification s'applique). Données traitées hors du Maroc (Singapour ou États-Unis). Prix qui changent souvent. |
| **Modèle open source auto-hébergé** | Au-delà de 100 000 questions par mois | Coût fixe, quel que soit le nombre de questions : à 100 000 questions, Haiku coûte ≈ 200 $/mois, le prix d'un serveur GPU d'entrée de gamme. Données sur notre serveur, éventuellement au Maroc. Indépendance totale, pas de quotas externes. | Demande des compétences d'exploitation (mises à jour, surveillance, disponibilité). Les petits modèles sont plus faibles en arabe classique ; un modèle plus gros demande un serveur plus cher, ce qui repousse le seuil de rentabilité. Retenu seulement s'il passe la même évaluation. |

**Citations vérifiées par notre code.** Chaque fragment du corpus a un identifiant stable. Le modèle cite ces identifiants, et le serveur vérifie que chaque citation correspond à un fragment réellement récupéré ; sinon la réponse est rejetée. La règle « pas de source, pas de réponse » tient donc quel que soit le modèle.

**Choix final.** Les trois options passent le même jeu d'évaluation (§6.7). On retient la moins chère qui atteint les seuils. Tarifs indicatifs de novembre 2026, à confirmer au moment de souscrire.

---

## 7. Chaîne de traitement des contenus (chemin critique)

Le chantier le plus long n'est pas le site. C'est la transformation de l'œuvre en texte fiable et structuré.

### 7.1 Livres et articles

1. **Collecte des meilleures sources.** L'idéal est d'obtenir les fichiers Word ou InDesign de l'éditeur, ce qui évite l'OCR. À défaut, on part d'un PDF. En dernier recours, on numérise à 400 dpi.
2. **OCR de l'arabe.** On compare 2 ou 3 moteurs sur 20 pages représentatives : par exemple Google Document AI, Azure Document Intelligence et un OCR par modèle de vision. Les critères sont le taux d'erreur par caractère et la gestion des notes, des versets et de la mise en page.
3. **Structuration automatique vers le format pivot :** titres, paragraphes, notes, versets, hadiths et sauts de page de l'édition d'origine.
4. **Pré-correction automatique.** L'orthographe est corrigée, les versets sont comparés au texte de référence, et les zones douteuses sont signalées.
5. **Relecture humaine** page par page dans l'établi de relecture, puis validation finale par le référent.
6. **Publication,** puis indexation pour la recherche, puis indexation pour l'IA.

**Format pivot.** Chaque document est stocké en JSON, sous forme de blocs. Chaque bloc a un type, un texte, sa page d'origine et un identifiant de paragraphe stable. Ce format est versionné. C'est la source unique qui alimente la liseuse, la recherche, l'IA et les exports (EPUB et PDF en V2).

### 7.2 Conférences

1. **Inventaire des vidéos** (chaînes, qualité audio) et récupération de l'audio pour le traitement.
2. **Transcription.** On compare 2 ou 3 moteurs sur 30 minutes représentatives, qui mêlent arabe classique, passages en darija et questions du public. Par exemple : Whisper large-v3 auto-hébergé et une ou deux API commerciales. Les critères sont le taux d'erreur et la précision de l'horodatage par phrase.
3. **Post-traitement par IA :**
   - ponctuation et découpage en paragraphes ;
   - identification et vérification des versets ;
   - distinction entre l'orateur et le public ;
   - proposition de chapitres et d'un résumé.
4. **Relecture humaine** (audio et texte synchronisés), puis validation.
5. **Publication :** la transcription synchronisée alimente le site, la recherche et l'IA.

### 7.3 Relecture humaine

La relecture des textes et des transcriptions est le travail le plus lourd du projet. Son volume dépend de l'inventaire : il sera mesuré sur un échantillon de pages et de conférences avant toute planification. Elle est confiée à une équipe de relecteurs, par exemple des étudiants formés au guide de relecture.

**Priorisation.** On publie d'abord les œuvres majeures et les conférences les plus vues. Le site et l'assistant s'enrichissent ensuite au fil de l'eau.

---

## 8. Architecture technique

### 8.1 Vue d'ensemble

```
     Vercel (CDN, pare-feu) · Cloudflare gratuit (DNS, Turnstile)
                                      │
               ┌──────────────────────┴───────────────────────┐
               │        Application Next.js (TypeScript)      │
               │  Site public (statique/ISR) · API · Chat     │
               │  Payload CMS (back-office intégré)           │
               └───┬────────────┬─────────────┬───────────┬───┘
                   │            │             │           │
            PostgreSQL     Meilisearch    Stockage R2   API Claude
            + pgvector     (recherche     (PDF, audio,  (Anthropic)
            (contenus,      plein texte)   scans,
             vecteurs,                     images)
             comptes)
                   ▲
                   │ écrit les contenus, les fragments et les vecteurs
      ┌────────────┴──────────────────────────────────┐
      │ Pipeline d'ingestion (Python, tâches de fond)  │
      │ OCR · transcription · structuration ·          │
      │ contextualisation · embeddings · évaluation    │
      └───────────────────────────────────────────────┘
```

### 8.2 Choix technologiques

| Couche | Choix | Pourquoi | Alternative |
|---|---|---|---|
| Framework web | Next.js (App Router), React, TypeScript en mode strict | Rendu serveur et statique pour le référencement et la vitesse, streaming pour le chat, écosystème mature | Nuxt, SvelteKit, Astro |
| Styles et composants | Tailwind CSS v4 (propriétés logiques `ms-`/`me-` pour le RTL), Radix UI ou shadcn/ui, Motion | Composants accessibles, RTL natif, design system traduit en code | CSS Modules |
| CMS | Payload CMS 3, intégré à l'application Next.js | Open source, TypeScript, PostgreSQL, composants d'administration sur mesure (établi de relecture), pas de SaaS imposé | Strapi, Sanity |
| Base de données | PostgreSQL 16+ avec pgvector | Une seule base pour les contenus, les comptes et les vecteurs, largement suffisante à cette échelle | Qdrant en service séparé |
| Recherche plein texte | Meilisearch | Résultats instantanés, tolérance aux fautes, normalisation de l'arabe, facettes | Typesense, OpenSearch |
| Embeddings | BGE-M3 (open source), hébergé sur notre VPS | Gratuit, bonne qualité en arabe | Cohere Embed multilingual, s'il fait mieux au banc d'essai |
| Re-classement | bge-reranker-v2-m3, hébergé sur notre VPS | Gratuit quel que soit le nombre de questions (Cohere Rerank coûterait ≈ 2 $ pour 1 000 questions) | Cohere Rerank, s'il fait mieux au banc d'essai |
| Modèle de langage | Claude Haiku 5.5 pour toutes les étapes, via le SDK officiel Anthropic, derrière une couche indépendante du fournisseur | Coût le plus bas, Citations natives, prompt caching | Qwen ; modèle open source auto-hébergé au-delà de 100 000 questions/mois |
| Pipeline d'ingestion | Python 3.12 avec une file de tâches simple | Écosystème OCR, reconnaissance vocale et traitement de l'arabe (CAMeL Tools) | — |
| Vidéo | Lecteur YouTube allégé (lite-youtube) au MVP, puis Bunny Stream ou Mux si besoin d'indépendance | Aucun coût de diffusion au départ | — |
| Fichiers | Cloudflare R2 (10 Go gratuits, puis ≈ 0,015 $/Go par mois) | Compatible S3, sans frais de sortie (PDF et audio téléchargés) | Amazon S3 |
| Hébergement | Vercel (application, CDN et pare-feu), Cloudflare sur l'offre gratuite (DNS, Turnstile, R2), PostgreSQL en région UE : offre gratuite de Neon si la base reste sous 1 Go après l'inventaire, sinon Supabase (≈ 25 $/mois), un VPS (8 vCPU, 16 Go, ≈ 20 $/mois) pour les tâches Python, Meilisearch, les embeddings et le re-classement (tous open source et gratuits), et Sentry et Langfuse sur leurs offres gratuites (5 000 erreurs et 50 000 unités par mois, soit ≈ 10 000 questions) | Peu d'exploitation pour une petite équipe, région européenne proche du Maroc | Tout sur un seul VPS (Docker Compose, Coolify) : moins cher, mais plus d'exploitation |
| E-mail | Resend, offre gratuite (100 e-mails par jour) | Liens magiques de connexion, e-mails transactionnels | Brevo, Amazon SES |
| Mesure d'audience | Umami, offre cloud gratuite (100 000 événements par mois) ou hébergé sur le VPS | Gratuit, respect de la vie privée, pas de bannière cookies | Plausible (payant) |
| Erreurs et traces IA | Sentry, Langfuse | — | — |
| Tests | Vitest ; Playwright (parcours complets et captures d'écran en clair et en sombre) ; axe-core ; Lighthouse CI | — | — |

### 8.3 Modèle de données (entités principales)

- **Œuvre :** type (livre ou article), titre, année, éditeur, état dans le pipeline.
- **Section** (chapitre ou section) et **Bloc** (paragraphe, titre, note, verset, hadith). Chaque bloc a un identifiant stable et sa page d'origine.
- **Conférence :** source vidéo, audio, durée, date, lieu, série, chapitres.
- **Segment de transcription :** début, fin, texte, locuteur.
- **Thème, Série, Parcours, Concept (V2), Citation d'accueil.**
- **Fragment** (pour l'IA) : texte, phrase de contexte, source (identifiants de blocs ou intervalle horaire), embedding.
- **Utilisateur, Progression, Marque-page, Surlignage, Note.**
- **Conversation, Message** (avec ses citations), **Avis**.
- **Tâche de relecture :** page ou segment concerné, statut, relecteur, validateur.

### 8.4 Organisation du dépôt (proposée)

```
apps/web/          Next.js + Payload (site, back-office, API, chat)
pipeline/          Python : OCR, transcription, structuration, indexation, évaluation
packages/design/   tokens du design system (exportés depuis Figma)
eval/              jeu de questions de référence et résultats d'évaluation
docs/              cahier des charges, décisions d'architecture (ADR)
```

---

## 9. Exigences non fonctionnelles

### 9.1 Performance

Les mesures sont faites sur mobile, en 4G, avec un appareil milieu de gamme, au 75e percentile des visites.

- LCP inférieur à 2,0 s, INP inférieur à 200 ms, CLS inférieur à 0,05.
- Score Lighthouse mobile d'au moins 95 sur chaque gabarit, en performance, accessibilité, bonnes pratiques et SEO.
- JavaScript initial inférieur à 150 Ko compressés sur les pages de lecture.
- Polices arabes réduites aux caractères utilisés (*subsetting*) et préchargées.
- Recherche : réponse du serveur en moins de 100 ms.
- Assistant : premier mot affiché en moins de 4 s, réponse complète en moins de 20 s.

### 9.2 Accessibilité

- Conformité WCAG 2.2 AA.
- Tests avec des lecteurs d'écran (NVDA, VoiceOver) en arabe.
- Les transcriptions servent aussi l'accessibilité pour les personnes sourdes ou malentendantes.
- Contrastes vérifiés en mode clair et en mode sombre.

### 9.3 Référencement et partage

- Données structurées schema.org : `Person`, `Book`, `Chapter`, `Article`, `VideoObject` (avec la transcription), `BreadcrumbList`.
- Sitemaps par type de contenu, URL lisibles en arabe.
- Images de partage (Open Graph) générées automatiquement, avec un rendu correct de l'arabe. Il faut tester les générateurs légers, qui gèrent mal les ligatures arabes. Un rendu par navigateur sans interface est la solution de repli.
- Cartes de citation partageables : une image d'un extrait accompagnée de sa référence (V1).

### 9.4 Sécurité

- Couverture de l'OWASP Top 10, en-têtes de sécurité dont une CSP stricte, surveillance des dépendances.
- Back-office protégé par une double authentification, avec des rôles et un journal d'audit.
- Secrets hors du code, clés d'API utilisées uniquement côté serveur.
- Sauvegardes quotidiennes de la base et des fichiers, conservées 30 jours, avec un test de restauration chaque trimestre.

### 9.5 Données personnelles

- Conformité avec la loi marocaine 09-08 (sous le contrôle de la CNDP) et avec le RGPD pour les visiteurs européens.
- Minimisation des données :
  - aucun compte obligatoire ;
  - mesure d'audience sans cookies ;
  - conversations anonymisées ;
  - durées de conservation définies ;
  - export ou suppression du compte en un clic.

### 9.6 Pérennité

- Contenus stockés dans un format ouvert : JSON pivot, puis exports EPUB, PDF et TEI en V2. Dépôt régulier d'archives.
- Code documenté, décisions d'architecture tracées (ADR), infrastructure décrite sous forme de code.
- Indépendance : YouTube, le fournisseur d'IA et l'hébergeur sont remplaçables. Le départ de l'un d'eux ne doit pas empêcher de servir les contenus.

---

## 10. Planning et tâches

### 10.1 Équipe minimale

| Rôle | Charge |
|---|---|
| Porteur du projet (chef de projet) | En continu |
| Référent scientifique | Présence régulière tout au long du projet |
| Designer UI/UX (expérience de l'arabe et du RTL) | Temps plein pendant la phase design, puis ponctuellement |
| Développeur full-stack (lead) | Temps plein |
| Développeur data / IA (Python) | Mi-temps |
| Relecteurs (étudiants) | 3 à 6 personnes, selon le volume du corpus |

### 10.2 Phases

Ce planning donne l'ordre des phases et leurs chevauchements, sans durée précise. Les dates seront fixées après l'inventaire et la constitution de l'équipe.

| Phase | Position | Livrable |
|---|---|---|
| 0. Cadrage | En premier | Inventaire, décision sur le §6.1, cahier des charges validé |
| 1. Design | Après le cadrage | Design system, maquettes, prototype testé |
| 2. Contenus | Dès le début, en continu | Pipeline opérationnel, premiers livres et premières conférences validés |
| 3. Socle web (MVP) | Quand le design est avancé | Site, liseuse, lecteur, recherche, back-office |
| 4. Assistant IA | Quand les premiers contenus sont validés | Index, pipeline RAG, seuils d'évaluation atteints |
| 5. Bêta fermée | Une fois le MVP complet | 30 à 50 testeurs (étudiants, proches), corrections |
| 6. Lancement | Après la bêta | MVP public et assistant en bêta publique |
| V1 et V2 | Ensuite | Voir les priorités du §5 |

### 10.3 Lots de tâches

**CAD — Cadrage**
- [ ] CAD-01 Réaliser l'inventaire complet du corpus (tableur partagé, modèle du §2).
- [ ] CAD-02 Désigner le référent scientifique et les relecteurs.
- [ ] CAD-03 Trancher le positionnement de l'assistant (§6.1).
- [ ] CAD-04 Choisir le nom de la plateforme et le nom de domaine. Ouvrir les comptes nécessaires (Cloudflare, hébergeur, Anthropic…).
- [ ] CAD-05 Valider le budget : développement, design, relecture, infrastructure, IA.
- [ ] CAD-06 Valider ce cahier des charges en version 1.0.

**DES — Design**
- [ ] DES-01 Mener des entretiens avec 5 utilisateurs cibles. Analyser 5 bibliothèques numériques de référence.
- [ ] DES-02 Proposer 2 à 3 moodboards et faire choisir une piste.
- [ ] DES-03 Créer l'identité : logotype, palette, typographies (avec des tests de lisibilité en arabe).
- [ ] DES-04 Construire le design system Figma : tokens et composants, en RTL, clair et sombre.
- [ ] DES-05 Réaliser les wireframes de tous les gabarits.
- [ ] DES-06 Réaliser les maquettes haute fidélité, mobile et desktop.
- [ ] DES-07 Construire le prototype des 4 parcours clés et le tester avec des utilisateurs.
- [ ] DES-08 Créer les motifs de zellige en SVG et les états vides, d'erreur et de chargement.
- [ ] DES-09 Spécifier les animations et les micro-interactions.

**CON — Contenus et pipeline**
- [ ] CON-01 Collecter les fichiers sources auprès des éditeurs, dans les archives et sur les chaînes vidéo.
- [ ] CON-02 Comparer les moteurs d'OCR sur 20 pages et en choisir un.
- [ ] CON-03 Comparer les moteurs de transcription sur 30 minutes et en choisir un.
- [ ] CON-04 Définir le format pivot (JSON par blocs) et ses règles.
- [ ] CON-05 Écrire le script de conversion de l'OCR vers le format pivot (structure, notes, pages d'origine).
- [ ] CON-06 Écrire le script de transcription : segments horodatés et post-traitement par IA.
- [ ] CON-07 Mettre en place la vérification automatique des versets contre le texte coranique de référence.
- [ ] CON-08 Rédiger le guide de relecture et former les relecteurs.
- [ ] CON-09 Relire et valider les contenus par vagues, selon les priorités définies en CAD-01.
- [ ] CON-10 Rédiger la biographie, la chronologie, les textes éditoriaux et les parcours thématiques.
- [ ] CON-11 Produire les résumés des conférences et des chapitres (par IA, avec validation humaine).

**DEV — Socle web**
- [ ] DEV-01 Initialiser le dépôt : monorepo, TypeScript strict, lint, formatage, intégration continue.
- [ ] DEV-02 Installer Next.js, Payload et PostgreSQL. Créer les environnements de développement, de préproduction et de production.
- [ ] DEV-03 Intégrer les tokens du design system, les thèmes clair et sombre, et le sens de lecture RTL.
- [ ] DEV-04 Regrouper les textes de l'interface dans un fichier à part, et formater les dates et les nombres en arabe.
- [ ] DEV-05 Implémenter le modèle de données dans Payload (§8.3) et les rôles.
- [ ] DEV-06 Écrire l'import du format pivot vers la base.
- [ ] DEV-07 Développer les gabarits : accueil, biographie, catalogues, fiche d'une œuvre.
- [ ] DEV-08 Développer la liseuse : réglages, sommaire, notes, versets, pages d'origine, liens par paragraphe, bouton « Citer ».
- [ ] DEV-09 Développer la page d'une conférence : lecteur, chapitres, reprise, lien horodaté.
- [ ] DEV-10 Développer la transcription synchronisée (V1).
- [ ] DEV-11 Indexer les contenus dans Meilisearch avec la normalisation de l'arabe. Développer la recherche globale (Ctrl+K) et la page de résultats.
- [ ] DEV-12 Développer l'établi de relecture dans le back-office (scan et texte, audio et transcription).
- [ ] DEV-13 Développer le tableau de suivi du pipeline.
- [ ] DEV-14 Mettre en place le référencement : données structurées, sitemaps, images Open Graph en arabe.
- [ ] DEV-15 Installer la mesure d'audience, Sentry et les sauvegardes.
- [ ] DEV-16 Rendre le site installable (PWA). La lecture hors ligne vient en V2.
- [ ] DEV-17 Développer l'espace personnel : authentification, synchronisation de la progression et des notes (V1).
- [ ] DEV-18 Héberger l'audio et publier le flux podcast (V1).
- [ ] DEV-19 Créer les pages légales, le formulaire de contact et la lettre d'information.

**IA — Assistant**
- [ ] IA-01 Construire le jeu d'évaluation avec le référent (150 à 200 questions).
- [ ] IA-02 Découper le corpus en fragments et les contextualiser (Haiku 5.5, en traitement par lots).
- [ ] IA-03 Évaluer BGE-M3 et bge-reranker sur le jeu d'IA-01, et les comparer à Cohere.
- [ ] IA-04 Indexer dans pgvector et en BM25. Mettre en place la recherche hybride et le re-classement.
- [ ] IA-05 Développer l'analyse et la reformulation des questions (arabe classique et darija).
- [ ] IA-06 Développer la génération derrière une couche indépendante du fournisseur : Citations et vérification des citations, prompt caching, streaming, et le contrôle « pas de source, pas de réponse ».
- [ ] IA-07 Développer l'interface de chat : sources cliquables vers la liseuse et la vidéo, suggestions, avis, partage.
- [ ] IA-08 Développer la fonction « Interroger cette œuvre » (recherche limitée à une œuvre).
- [ ] IA-09 Mettre en place les garde-fous : hors sujet, limites de requêtes, Turnstile, plafond budgétaire.
- [ ] IA-10 Brancher le traçage Langfuse et la supervision dans le back-office.
- [ ] IA-11 Automatiser l'évaluation dans l'intégration continue, comparer Haiku et Qwen, et atteindre les seuils du §6.7.
- [ ] IA-12 Mener la bêta fermée, analyser les retours et itérer.
- [ ] IA-13 Ajouter la recherche par le sens à la recherche du site (V1).

**QA — Qualité et lancement**
- [ ] QA-01 Écrire les tests de bout en bout des parcours clés (Playwright), avec des tests de régression visuelle en clair et en sombre.
- [ ] QA-02 Réaliser l'audit d'accessibilité : axe-core et tests manuels avec lecteurs d'écran en arabe.
- [ ] QA-03 Intégrer le budget de performance à l'intégration continue (Lighthouse CI).
- [ ] QA-04 Réaliser des tests de charge sur le chat et la recherche.
- [ ] QA-05 Réaliser l'audit de sécurité : en-têtes, authentification du back-office, dépendances.
- [ ] QA-06 Faire la recette avec le référent scientifique (contenus et assistant).
- [ ] QA-07 Préparer le plan de lancement : annonce, réseaux sociaux, partenaires académiques.

---

## 11. Risques

| Risque | Impact | Parade |
|---|---|---|
| Qualité insuffisante de l'OCR ou de la transcription | Retards, erreurs | Bancs d'essai, fichiers numériques des éditeurs, relecture humaine, priorisation |
| Charge de relecture sous-estimée | Retard majeur | Chiffrage sur échantillon, équipe de relecteurs, lancement progressif |
| Erreur dans un verset coranique | Grave (crédibilité, dimension religieuse) | Vérification automatique systématique et validation humaine |
| L'assistant attribue au savant des propos qu'il n'a pas tenus | Grave | Option A du §6.1, citations obligatoires, abstention, évaluation, supervision |
| Critiques sur le principe d'une IA associée à un savant | Réputation | Caution du savant, transparence, page « Comment fonctionne l'assistant » |
| Explosion des coûts IA (abus, robots) | Budget | Limites de requêtes, Turnstile, plafond mensuel, cache |
| Dépendance à YouTube | Disponibilité | Conservation des fichiers sources et migration possible vers un hébergement dédié |
| Défauts de RTL ou de typographie arabe | Qualité perçue | RTL conçu dès la maquette, tests visuels automatisés, relecteurs arabophones |
| Dérive du périmètre | Retard | Priorités MVP / V1 / V2 tenues. Tout ajout va au backlog. |

---

## 12. Indicateurs de succès

- **Corpus :** part des œuvres inventoriées qui sont publiées et validées.
- **Qualité technique :** Core Web Vitals jugés « bons » sur tous les gabarits, score Lighthouse d'au moins 95.
- **Usage :** visiteurs mensuels, temps de lecture et d'écoute, taux de retour à 30 jours.
- **Assistant :** part des réponses notées 👍, taux d'abstention, aucune citation erronée signalée et confirmée.
- **Rayonnement :** citations du site dans des travaux universitaires, partages.

---

## 13. Questions ouvertes

1. Quel est le volume réel : combien de livres, d'articles et d'heures de conférences ? Sous quels formats ?
2. Existe-t-il déjà un site, une chaîne YouTube officielle, ou des fichiers numériques chez les éditeurs ?
3. Quel positionnement pour l'assistant : option A ou option B (§6.1) ?
4. Le téléchargement des PDF est-il souhaité ?
5. Quels sont le budget et le délai visés ? Quelle équipe est disponible : développement interne, prestataires, bénévoles ?
6. Quels seront le nom de la plateforme et son nom de domaine ?
7. Pour l'hébergement, préférez-vous des services managés ou un serveur unique ?
