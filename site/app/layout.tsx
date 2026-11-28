import type { Metadata, Viewport } from "next";
import { Amiri, Amiri_Quran, IBM_Plex_Sans_Arabic, Reem_Kufi } from "next/font/google";
import "./globals.css";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import SmoothScroll from "@/components/site/SmoothScroll";
import CommandPalette from "@/components/site/CommandPalette";
import Toaster from "@/components/ui/Toaster";

const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
const quran = Amiri_Quran({ subsets: ["arabic"], weight: "400", variable: "--font-quran-face", display: "swap" });
const kufi = Reem_Kufi({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-kufi-face", display: "swap" });
const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bouchikhi.vercel.app"),
  title: {
    default: "منصة الدكتور الشاهد البوشيخي",
    template: "%s · منصة الدكتور الشاهد البوشيخي",
  },
  description:
    "المكتبة الرقمية لأعمال الدكتور الشاهد البوشيخي: كتبه ومحاضراته ومقالاته في الدراسة المصطلحية والقرآن الكريم، في مكان واحد، للقراءة والبحث والاستشهاد.",
  openGraph: { locale: "ar_MA", type: "website", siteName: "منصة الدكتور الشاهد البوشيخي" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3ead8" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1713" },
  ],
};

const THEME_SCRIPT = `(function(){document.documentElement.classList.add('js');try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="light"
      suppressHydrationWarning
      className={`${amiri.variable} ${quran.variable} ${kufi.variable} ${plex.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://i.ytimg.com" />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[100] focus:bg-accent focus:text-accent-ink focus:px-4 focus:py-2 focus:rounded-full"
        >
          انتقل إلى المحتوى
        </a>
        <SmoothScroll />
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <CommandPalette />
        <Toaster />
      </body>
    </html>
  );
}
