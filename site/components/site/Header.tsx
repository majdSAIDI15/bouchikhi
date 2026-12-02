"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { NAV, isActive, openSearch } from "./nav";
import { ZelligePattern } from "@/components/ui/Zellige";

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const reader = /\/qiraa\/?$/.test(pathname);

  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      setScrolled(y > 12);
      setHidden(y > 240 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  if (reader) return null;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow,backdrop-filter] duration-500 ease-[var(--ease-out-expo)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${scrolled ? "bg-paper/78 shadow-[0_1px_0_var(--line)] backdrop-blur-xl backdrop-saturate-150" : "bg-transparent"}`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center gap-4 px-5 md:px-8">
          <Link href="/" aria-label="الصفحة الرئيسية" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="القائمة الرئيسية" className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative block rounded-full px-4 py-2 text-base transition-colors ${
                        active ? "text-ink" : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 -z-10 rounded-full bg-ink/[0.06] ring-1 ring-line"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      {item.label}
                      {"soon" in item && item.soon && (
                        <span className="absolute -top-1 left-1 rounded-full bg-gold px-1.5 text-xs leading-4 text-paper">قريبًا</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-1 lg:ms-0">
            <button
              type="button"
              onClick={() => openSearch()}
              className="group flex h-11 min-w-11 items-center justify-center gap-2 rounded-full ps-3 pe-2 text-ink-2 ring-1 ring-line transition hover:bg-ink/5 hover:text-ink sm:pe-3"
              aria-label="البحث (Ctrl+K)"
            >
              <Search className="size-[17px] transition-transform duration-500 group-hover:-rotate-12" />
              <span className="hidden text-sm sm:inline">ابحث</span>
              <kbd className="hidden rounded-lg bg-ink/5 px-1.5 py-0.5 font-sans text-xs text-ink-3 md:inline" dir="ltr">
                Ctrl K
              </kbd>
            </button>
            <ThemeToggle />
            <button
              type="button"
              className="grid size-11 place-items-center rounded-full text-ink lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 overflow-hidden bg-deep text-deep-ink lg:hidden"
            initial={{ clipPath: "circle(0% at 92% 36px)" }}
            animate={{ clipPath: "circle(150% at 92% 36px)" }}
            exit={{ clipPath: "circle(0% at 92% 36px)" }}
            transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
          >
            <ZelligePattern id="menu-z" className="absolute inset-0 text-gold-2" size={84} opacity={0.14} />
            <nav className="relative flex h-full flex-col justify-center gap-2 px-8 pt-16" aria-label="القائمة">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.18 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link href={item.href} className="flex items-baseline gap-4 py-2 font-kufi text-4xl">
                    <span className="num text-sm text-gold-2">{String(i + 1).padStart(2, "0").replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d])}</span>
                    {item.label}
                    {"soon" in item && item.soon && <span className="text-sm text-gold-2">قريبًا</span>}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
