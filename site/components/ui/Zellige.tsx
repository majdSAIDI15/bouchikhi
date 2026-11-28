// Géométrie de zellige générée (cahier §4.2 : motifs SVG à faible contraste).

function starPoints(cx: number, cy: number, R: number, rot = 0, ratio = 0.7654) {
  const pts: string[] = [];
  for (let k = 0; k < 16; k++) {
    const a = ((k * 22.5 + rot - 90) * Math.PI) / 180;
    const r = k % 2 === 0 ? R : R * ratio;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function octagon(cx: number, cy: number, R: number, rot = 22.5) {
  const pts: string[] = [];
  for (let k = 0; k < 8; k++) {
    const a = ((k * 45 + rot - 90) * Math.PI) / 180;
    pts.push(`${(cx + R * Math.cos(a)).toFixed(2)},${(cy + R * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

/** Étoile à huit branches (خاتم سليمان). */
export function Star8({ className, strokeWidth = 1.2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
      <polygon points={starPoints(50, 50, 46)} />
      <polygon points={octagon(50, 50, 24)} />
      <circle cx="50" cy="50" r="6" />
    </svg>
  );
}

/** Rosace complexe : chaque tracé porte la classe `z-line` pour l'animation de dessin. */
export function Rosette({ className }: { className?: string }) {
  const lines: string[] = [];
  for (let k = 0; k < 16; k++) {
    const a = ((k * 22.5 - 90) * Math.PI) / 180;
    lines.push(`M${(200 + 62 * Math.cos(a)).toFixed(2)},${(200 + 62 * Math.sin(a)).toFixed(2)} L${(200 + 186 * Math.cos(a)).toFixed(2)},${(200 + 186 * Math.sin(a)).toFixed(2)}`);
  }
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden fill="none" stroke="currentColor" strokeLinejoin="round">
      <circle className="z-line" cx="200" cy="200" r="192" strokeWidth="0.8" />
      <circle className="z-line" cx="200" cy="200" r="184" strokeWidth="0.5" />
      <polygon className="z-line" points={starPoints(200, 200, 184)} strokeWidth="1.1" />
      <polygon className="z-line" points={starPoints(200, 200, 184, 22.5)} strokeWidth="0.7" />
      <polygon className="z-line" points={octagon(200, 200, 120)} strokeWidth="0.9" />
      <polygon className="z-line" points={starPoints(200, 200, 118, 0, 0.62)} strokeWidth="1" />
      <polygon className="z-line" points={octagon(200, 200, 70, 0)} strokeWidth="0.8" />
      <polygon className="z-line" points={starPoints(200, 200, 62, 22.5, 0.7)} strokeWidth="1" />
      {lines.map((d, i) => (
        <path key={i} className="z-line" d={d} strokeWidth="0.45" />
      ))}
      <circle className="z-line" cx="200" cy="200" r="14" strokeWidth="1" />
    </svg>
  );
}

/** Motif répété (étoile et croix) pour les fonds de section. */
export function ZelligePattern({
  id,
  className,
  size = 64,
  opacity = 0.09,
}: {
  id: string;
  className?: string;
  size?: number;
  opacity?: number;
}) {
  const s = size;
  const R = s * 0.36;
  return (
    <svg className={className} aria-hidden width="100%" height="100%">
      <defs>
        <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.8" opacity={opacity}>
            <polygon points={starPoints(s / 2, s / 2, R)} />
            <polygon points={octagon(s / 2, s / 2, R * 0.5)} />
            <polygon points={starPoints(0, 0, R)} />
            <polygon points={starPoints(s, 0, R)} />
            <polygon points={starPoints(0, s, R)} />
            <polygon points={starPoints(s, s, R)} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Arc outrepassé marocain (pour encadrer les portraits). */
export function archPath(w: number, h: number) {
  const r = w / 2;
  const top = r * 1.15;
  return `M0,${h} L0,${top} C0,${top - r * 0.95} ${w * 0.18},${top - r * 1.15} ${r},${top - r * 1.15} C${w * 0.82},${top - r * 1.15} ${w},${top - r * 0.95} ${w},${top} L${w},${h} Z`;
}

/** Petit séparateur ornemental. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div className={`rule-star ${className ?? ""}`} aria-hidden>
      <Star8 className="size-5" strokeWidth={3} />
    </div>
  );
}
