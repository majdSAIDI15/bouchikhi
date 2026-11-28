import name from "@/content/name-ruqaa.json";

/** « الشاهد البوشيخي » en tracés vectoriels (Aref Ruqaa, mise en forme HarfBuzz). */
export default function NameMark({ className, title = "الشاهد البوشيخي" }: { className?: string; title?: string }) {
  const [x, y, w, h] = name.viewBox;
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={className} role="img" aria-label={title}>
      <title>{title}</title>
      {name.paths.map((d, i) => (
        <path key={i} d={d} className="name-path" />
      ))}
    </svg>
  );
}
