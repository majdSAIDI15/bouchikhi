"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { motion } from "motion/react";
import Book3D, { type BookFace } from "@/components/books/Book3D";
import { ar } from "@/lib/arabic";

export type ShelfBook = BookFace & { year: number; pages: number };

export default function BookShelf({ books }: { books: ShelfBook[] }) {
  return (
    <div className="relative">
      <div className="mask-fade-x -mx-5 overflow-x-auto px-5 pb-6 pt-10 md:-mx-8 md:px-8" data-lenis-prevent-wheel>
        <ul className="flex w-max items-end gap-10 md:gap-14">
          {books.map((b, i) => (
            <motion.li
              key={b.slug}
              initial={{ opacity: 0, y: 40, rotateZ: -2 }}
              whileInView={{ opacity: 1, y: 0, rotateZ: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link href={`/kutub/${b.slug}/`} className="group block" aria-label={b.title}>
                <ViewTransition name={`cover-${b.slug}`} share="morph" default="none">
                  <div>
                    <Book3D book={b} width={176} height={252} depth={b.pages > 150 ? 40 : 18} />
                  </div>
                </ViewTransition>
                <div className="mt-7 w-[176px]">
                  <p className="line-clamp-2 font-kufi text-[1.02rem] leading-snug text-ink transition-colors group-hover:text-gold">{b.title}</p>
                  <p className="mt-1 text-xs text-ink-3">
                    {ar(b.year)} · {ar(b.pages)} صفحة
                  </p>
                </div>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[86px] h-3 rounded-full bg-gradient-to-b from-paper-3 to-transparent opacity-80" />
    </div>
  );
}
