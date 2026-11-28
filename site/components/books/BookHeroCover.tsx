"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";
import Book3D, { type BookFace } from "./Book3D";

/** Grande couverture 3D de la fiche, que l'on peut retourner pour lire le dos. */
export default function BookHeroCover({ book, depth }: { book: BookFace; depth: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flex flex-col items-center">
      <div className="hidden sm:block">
        <Book3D book={book} width={300} height={430} depth={depth} flipped={flipped} eager />
      </div>
      <div className="sm:hidden">
        <Book3D book={book} width={220} height={316} depth={depth * 0.75} flipped={flipped} eager />
      </div>
      {book.hasBack && (
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="mt-12 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-3 ring-1 ring-line transition hover:bg-ink/5 hover:text-ink"
        >
          <RotateCw className={`size-4 transition-transform duration-700 ${flipped ? "rotate-180" : ""}`} />
          {flipped ? "الواجهة" : "اقلب الكتاب"}
        </button>
      )}
    </div>
  );
}
