"use client";

import { useRef, useState } from "react";
import { ZelligePattern } from "@/components/ui/Zellige";

export type BookFace = {
  slug: string;
  title: string;
  kind: string;
  coverStyle: "scan" | "designed";
  accent: string;
  hasBack: boolean;
  series: string | null;
};

/** Couverture typographique pour les ouvrages sans couverture scannée (une image : son texte est décoratif). */
export function DesignedCover({ book }: { book: BookFace }) {
  return (
    <div role="img" aria-label={`غلاف «${book.title}»`} className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-[9%] text-center" style={{ background: book.accent, color: "#efe5cf" }}>
      <ZelligePattern id={`dz-${book.slug}`} className="absolute inset-0 text-[#e8c873]" size={38} opacity={0.22} />
      <div className="relative mt-[6%] h-px w-1/2 bg-[#e8c873]/60" />
      <div className="relative" aria-hidden>
        <p className="font-kufi text-[0.68em] text-[#e8c873]">{book.kind}</p>
        <p className="mt-[0.4em] font-kufi text-[1.25em] leading-[1.45]">{book.title}</p>
      </div>
      <p aria-hidden className="relative mb-[4%] font-read text-[0.72em] opacity-85">الشاهد البوشيخي</p>
    </div>
  );
}

export default function Book3D({
  book,
  width = 200,
  height = 290,
  depth = 26,
  flipped = false,
  interactive = true,
  eager = false,
}: {
  book: BookFace;
  width?: number;
  height?: number;
  depth?: number;
  flipped?: boolean;
  interactive?: boolean;
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const baseRy = flipped ? 180 - 18 : -22;

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!interactive || e.pointerType !== "mouse" || !ref.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--ry", `${baseRy + 14 + px * 26}deg`);
    ref.current.style.setProperty("--rx", `${-py * 14}deg`);
  }
  function onLeave() {
    setHover(false);
    ref.current?.style.removeProperty("--ry");
    ref.current?.style.removeProperty("--rx");
  }

  return (
    <div
      className="relative [perspective:1400px]"
      style={{ width, height }}
      onPointerMove={onMove}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={onLeave}
    >
      <div
        ref={ref}
        className="book3d"
        style={
          {
            "--w": `${width}px`,
            "--h": `${height}px`,
            "--d": `${depth}px`,
            "--ry": `${baseRy}deg`,
            "--shine": hover ? "120%" : "-120%",
            fontSize: `${width / 11}px`,
          } as React.CSSProperties
        }
      >
        <div className="face front bg-paper-3">
          {book.coverStyle === "scan" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/kutub/${book.slug}/cover.webp`} alt={`غلاف ${book.title}`} className="h-full w-full object-cover" loading={eager ? "eager" : "lazy"} draggable={false} />
          ) : (
            <DesignedCover book={book} />
          )}
        </div>
        <div className="face spine" aria-hidden style={{ background: book.accent }}>
          <span className="absolute inset-0 grid place-items-center">
            <span className="whitespace-nowrap font-kufi text-[0.55em] text-[#f3e7c9] [writing-mode:vertical-rl]">{book.title.slice(0, 34)}</span>
          </span>
        </div>
        <div className="face pages" />
        <div className="face back" style={{ background: book.accent }}>
          {book.hasBack ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/kutub/${book.slug}/back.webp`} alt={`ظهر غلاف «${book.title}»`} className="h-full w-full object-cover" loading="lazy" draggable={false} />
          ) : (
            <ZelligePattern id={`bz-${book.slug}`} className="absolute inset-0 text-[#e8c873]" size={34} opacity={0.25} />
          )}
        </div>
      </div>
      <div className="book3d-shadow" style={{ transform: hover ? "scale(1.06) translateY(6px)" : undefined }} />
    </div>
  );
}
