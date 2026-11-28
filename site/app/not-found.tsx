import Link from "next/link";
import { Rosette } from "@/components/ui/Zellige";

export default function NotFound() {
  return (
    <section className="relative isolate grid min-h-[80vh] place-items-center overflow-hidden px-5 pt-24 text-center">
      <Rosette className="absolute left-1/2 top-1/2 -z-10 w-[min(90vw,620px)] -translate-x-1/2 -translate-y-1/2 text-gold/15 animate-spin-slow" />
      <div>
        <p className="font-kufi text-8xl text-gold">٤٠٤</p>
        <h1 className="mt-4 font-kufi text-4xl text-ink">الصفحة غير موجودة</h1>
        <p className="mt-3 text-ink-2">لعلّ الرابط تغيّر، أو أن هذه الصفحة لم تُضف بعد.</p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-accent px-6 py-3 text-accent-ink">
          العودة إلى الرئيسية
        </Link>
      </div>
    </section>
  );
}
