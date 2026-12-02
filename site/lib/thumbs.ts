// Miniatures YouTube. Module sans dépendance : utilisable côté client sans embarquer le contenu JSON.

/**
 * Image choisie à la main quand la miniature par défaut ne montre pas le Docteur.
 * YouTube expose 3 images prises à ¼, ½ et ¾ de chaque vidéo (hq1, hq2, hq3).
 * « روح الشباب » : aucune image de la partie 1 ne le montre ; les deux parties forment une seule émission,
 * on reprend donc l'image prise au premier quart de la partie 2.
 */
const OVERRIDE: Record<string, string> = {
  clSRV0BV2WY: "rz0jEr8J-IA/hq1",
  "rz0jEr8J-IA": "rz0jEr8J-IA/hq1",
};

export function hasThumbOverride(id: string) {
  return id in OVERRIDE;
}

export function videoThumb(id: string, q: "hq" | "mq" | "maxres" = "hq") {
  const o = OVERRIDE[id];
  if (o) return `https://i.ytimg.com/vi/${o}.jpg`;
  return `https://i.ytimg.com/vi/${id}/${q === "maxres" ? "maxresdefault" : q === "mq" ? "mqdefault" : "hqdefault"}.jpg`;
}
