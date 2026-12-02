import name from "@/content/name-ruqaa.json";

/**
 * « الشاهد البوشيخي » en tracés vectoriels (Aref Ruqaa, mise en forme HarfBuzz).
 * `decorative` : le nom est déjà donné en texte à côté (ex. un h1 avec texte masqué), le SVG est alors ignoré
 * des lecteurs d'écran pour ne pas lire le nom deux fois.
 */
export default function NameMark({ className, title = "الشاهد البوشيخي", decorative = false }: { className?: string; title?: string; decorative?: boolean }) {
  const [x, y, w, h] = name.viewBox;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={className} {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": title })}>
      {!decorative && <title>{title}</title>}
      {name.paths.map((d, i) => (
        <path key={i} d={d} className="name-path" />
      ))}
    </svg>
  );
}
