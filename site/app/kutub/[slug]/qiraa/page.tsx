import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Reader from "@/components/books/Reader";
import { books, getBook } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return books.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/kutub/[slug]/qiraa">): Promise<Metadata> {
  const b = getBook((await params).slug);
  return b ? { title: `قراءة: ${b.title}` } : {};
}

export default async function ReadPage({ params }: PageProps<"/kutub/[slug]/qiraa">) {
  const b = getBook((await params).slug);
  if (!b) notFound();
  return (
    <Reader
      book={{
        slug: b.slug,
        title: b.title,
        year: b.year,
        publisher: b.publisher,
        place: b.place,
        pageMap: b.pageMap,
        toc: b.toc,
        scan: b.scan,
      }}
    />
  );
}
