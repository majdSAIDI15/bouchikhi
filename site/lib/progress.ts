"use client";

// Reprise de lecture/écoute (cahier §3.4 et §5.2) — stockage local, sans compte.
export type ProgressEntry =
  | { type: "book"; key: string; slug: string; title: string; page: number | null; index: number; total: number; at: number }
  | { type: "video"; key: string; id: string; title: string; t: number; duration: number; at: number }
  | { type: "article"; key: string; slug: string; title: string; ratio: number; block: number; at: number };

const KEY = "bouchikhi:progress";

export function readProgress(): ProgressEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as ProgressEntry[];
  } catch {
    return [];
  }
}

export function getProgress(key: string): ProgressEntry | undefined {
  return readProgress().find((e) => e.key === key);
}

export function saveProgress(entry: ProgressEntry) {
  try {
    const list = readProgress().filter((e) => e.key !== entry.key);
    list.unshift(entry);
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 12)));
  } catch {}
}

export function clearProgress(key: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify(readProgress().filter((e) => e.key !== key)));
  } catch {}
}
