"use client";

import { Command } from "cmdk";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, FileText, Film, Layers, Link2, ListTree, Loader2, Search, TextSearch } from "lucide-react";
import type MiniSearch from "minisearch";
import { loadIndex, runSearch, snippet, typeLabel, type DocType, type Hit, type SearchDoc } from "@/lib/search";

const ICON: Record<DocType, typeof BookOpen> = {
  book: BookOpen,
  chapter: ListTree,
  video: Film,
  series: Layers,
  article: FileText,
  page: Link2,
  para: FileText,
  back: BookOpen,
};
const ORDER: DocType[] = ["page", "book", "chapter", "series", "video", "article"];
const SUGGEST = ["المصطلح", "الهدى المنهاجي", "اللسان العربي", "تكريم الإنسان", "المعجم التاريخي", "القرويين"];

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [ms, setMs] = useState<MiniSearch<SearchDoc> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<string | undefined>).detail;
      if (detail) setQ(detail);
      setOpen(true);
    };
    addEventListener("open-search", onOpen);
    return () => removeEventListener("open-search", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    loadIndex("light").then(setMs);
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      clearTimeout(t);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const hits = useMemo(() => (ms && q.trim().length > 1 ? runSearch(ms, q, 40) : []), [ms, q]);
  const groups = useMemo(() => {
    const g = new Map<DocType, Hit[]>();
    for (const h of hits) {
      if (!g.has(h.type)) g.set(h.type, []);
      if (g.get(h.type)!.length < 6) g.get(h.type)!.push(h);
    }
    return ORDER.filter((t) => g.has(t)).map((t) => [t, g.get(t)!] as const);
  }, [hits]);

  function go(url: string) {
    setOpen(false);
    router.push(url);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center px-3 pt-[9vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-deep/45 backdrop-blur-[6px]" onClick={() => setOpen(false)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="البحث"
            className="relative w-full max-w-[680px] overflow-hidden rounded-[22px] bg-card shadow-lift ring-1 ring-line"
            initial={{ y: -16, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -10, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
          >
            <Command shouldFilter={false} loop label="البحث في المنصة" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
              <div className="flex items-center gap-3 border-b border-line px-5">
                {ms ? <Search className="size-5 shrink-0 text-gold" /> : <Loader2 className="size-5 shrink-0 animate-spin text-ink-3" />}
                <Command.Input
                  ref={inputRef}
                  value={q}
                  onValueChange={setQ}
                  placeholder="ابحث في الكتب والمحاضرات والمقالات…"
                  className="h-16 w-full bg-transparent text-lg text-ink outline-none placeholder:text-ink-3"
                />
                <kbd className="rounded-md bg-ink/5 px-2 py-1 text-[0.7rem] text-ink-3" dir="ltr">
                  Esc
                </kbd>
              </div>
              <Command.List className="max-h-[min(62vh,560px)] overflow-y-auto overscroll-contain p-2" data-lenis-prevent>
                {q.trim().length < 2 ? (
                  <div className="p-4">
                    <p className="mb-3 text-xs text-ink-3">جرّب البحث عن</p>
                    <div className="flex flex-wrap gap-2">
                      {SUGGEST.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setQ(s)}
                          className="rounded-full bg-paper-2 px-3.5 py-1.5 text-sm text-ink-2 ring-1 ring-line transition hover:bg-gold-soft hover:text-ink"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <p className="mt-6 text-xs leading-6 text-ink-3">
                      البحث يتجاهل التشكيل والتطويل، ويوحّد الهمزات (أ إ آ ا) والياء والتاء المربوطة، ويتسامح مع الأخطاء الإملائية. ضع العبارة بين علامتي تنصيص للبحث الحرفي.
                    </p>
                  </div>
                ) : (
                  <>
                    <Command.Empty className="px-4 py-10 text-center text-ink-3">{ms ? "لا نتائج في العناوين والفهارس." : "جارٍ تحميل الفهرس…"}</Command.Empty>
                    {groups.map(([type, items]) => (
                      <Command.Group
                        key={type}
                        heading={typeLabel(type)}
                        className="mb-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[0.72rem] [&_[cmdk-group-heading]]:text-ink-3"
                      >
                        {items.map((h) => {
                          const Icon = ICON[h.type];
                          return (
                            <Command.Item
                              key={h.id}
                              value={h.id}
                              onSelect={() => go(h.url)}
                              className="group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-ink-2 data-[selected=true]:bg-paper-2 data-[selected=true]:text-ink"
                            >
                              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-paper-2 text-gold ring-1 ring-line group-data-[selected=true]:bg-accent group-data-[selected=true]:text-accent-ink">
                                <Icon className="size-[17px]" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[0.98rem] text-ink" dangerouslySetInnerHTML={{ __html: snippet(h.title, h.terms, 200) }} />
                                <span className="block truncate text-xs text-ink-3">{h.sub}</span>
                              </span>
                            </Command.Item>
                          );
                        })}
                      </Command.Group>
                    ))}
                    <Command.Item
                      value="__full"
                      onSelect={() => go(`/bahth/?q=${encodeURIComponent(q)}`)}
                      className="mt-1 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line-2 px-3 py-3 text-ink-2 data-[selected=true]:border-gold data-[selected=true]:bg-gold-soft data-[selected=true]:text-ink"
                    >
                      <TextSearch className="size-5 text-gold" />
                      <span>
                        البحث في النصوص الكاملة عن «<span className="text-ink">{q}</span>»
                      </span>
                    </Command.Item>
                  </>
                )}
              </Command.List>
              <div className="flex items-center gap-4 border-t border-line bg-paper-2/60 px-5 py-2.5 text-[0.72rem] text-ink-3">
                <span>
                  <kbd className="font-sans">↵</kbd> فتح
                </span>
                <span>
                  <kbd className="font-sans">↑↓</kbd> تنقّل
                </span>
                <span className="ms-auto">فهرس محلي · بلا خادم</span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
