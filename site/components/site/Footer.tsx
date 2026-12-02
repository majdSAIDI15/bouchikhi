import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { ZelligePattern } from "@/components/ui/Zellige";
import NameMark from "@/components/ui/NameMark";
import { NAV } from "./nav";

const SOURCES = [
  { label: "قناة المحاضرات على يوتيوب", href: "https://www.youtube.com/@simehdi2000/videos" },
  { label: "مؤسسة البحوث والدراسات العلمية (مبدع)", href: "https://www.mobdii.com/" },
  { label: "جريدة المحجة", href: "https://almahajjafes.net/author/bouchikhi/" },
  { label: "مجلة حراء", href: "https://hiragate.com/author/chhdbochkhi/" },
];

export default function Footer() {
  return (
    <footer className="relative isolate mt-16 overflow-hidden md:mt-24 bg-deep text-deep-ink no-print">
      <ZelligePattern id="footer-z" className="absolute inset-0 -z-10 text-gold-2" size={72} opacity={0.12} />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold-2/60 to-transparent" />
      <div className="mx-auto max-w-[1320px] px-5 pb-10 pt-20 md:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <NameMark className="h-20 w-auto fill-gold-2 md:h-24" />
            <p className="mt-6 max-w-md font-read text-xl leading-9 text-deep-ink/80">
              مكتبة رقمية تجمع كتب الدكتور الشاهد البوشيخي ومحاضراته ومقالاته في مكان واحد، لتُقرأ وتُسمع ويُبحث فيها ويُستشهد بها.
            </p>
          </div>
          <nav aria-label="روابط المنصة">
            <h2 className="mb-5 text-sm text-gold-2">المنصة</h2>
            <ul className="grid grid-cols-2 gap-x-6">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-flex min-h-11 min-w-11 items-center text-deep-ink/85 hover:text-deep-ink">
                    <span className="ink-link">{n.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/bahth/" className="inline-flex min-h-11 min-w-11 items-center text-deep-ink/85 hover:text-deep-ink">
                  <span className="ink-link">البحث</span>
                </Link>
              </li>
            </ul>
          </nav>
          <div>
            <h2 className="mb-5 text-sm text-gold-2">المصادر</h2>
            <ul>
              {SOURCES.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 text-deep-ink/85 hover:text-deep-ink">
                    <span className="ink-link">{s.label}</span>
                    <ArrowUpLeft className="size-3.5 opacity-50 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-3 border-t border-deep-ink/15 pt-6 text-xs leading-6 text-deep-ink/75 md:flex-row md:items-center md:justify-between">
          <p>نموذج أولي (POC) غير منشور للعموم. حقوق النصوص والتسجيلات والصور محفوظة لأصحابها، ومصدر كل مادة مذكور معها.</p>
          <p>صُمّم بروح «مجلس العلم»: ورقٌ دافئ، وحبرٌ عميق، ومتّسعٌ للقراءة.</p>
        </div>
      </div>
    </footer>
  );
}
