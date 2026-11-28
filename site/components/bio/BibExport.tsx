"use client";

import { Download } from "lucide-react";

type Item = { title: string; pub: string; year: number | null };

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Export de la bibliographie (cahier §5.3 : BibTeX et RIS). */
export default function BibExport({ items }: { items: Item[] }) {
  const bib = () =>
    items
      .map((it, i) => `@book{bouchikhi${it.year ?? "nd"}_${i + 1},\n  author = {البوشيخي، الشاهد},\n  title = {${it.title}},\n  note = {${it.pub}},\n  year = {${it.year ?? ""}}\n}`)
      .join("\n\n");
  const ris = () => items.map((it) => `TY  - BOOK\nAU  - البوشيخي، الشاهد\nTI  - ${it.title}\nPB  - ${it.pub}\nPY  - ${it.year ?? ""}\nLA  - ar\nER  - `).join("\n");
  const cls = "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-ink-2 ring-1 ring-line transition hover:bg-ink/5 hover:text-ink";
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={cls} onClick={() => download("bouchikhi.bib", bib(), "application/x-bibtex;charset=utf-8")}>
        <Download className="size-4 text-gold" /> BibTeX
      </button>
      <button type="button" className={cls} onClick={() => download("bouchikhi.ris", ris(), "application/x-research-info-systems;charset=utf-8")}>
        <Download className="size-4 text-gold" /> RIS
      </button>
    </div>
  );
}
