export const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/sira/", label: "السيرة" },
  { href: "/muhadarat/", label: "المحاضرات" },
  { href: "/kutub/", label: "الكتب" },
  { href: "/maqalat/", label: "المقالات" },
  { href: "/is-al/", label: "اسأل", soon: true },
  { href: "/an/", label: "عن المنصة" },
] as const;

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href.replace(/\/$/, ""));
}

export function openSearch(query?: string) {
  window.dispatchEvent(new CustomEvent("open-search", { detail: query }));
}

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent("toast", { detail: message }));
}
