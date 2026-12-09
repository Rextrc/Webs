"use client";

import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/brand/Wordmark";
import { Link } from "@/components/providers/TransitionProvider";

const NAV = [
  { href: "/work", label: "Cars" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Simple top bar: logo on the left, three big links on the right. Same on every screen size. */
export function Header() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[90] -translate-y-24 rounded-full bg-paper px-5 py-3 text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/85 text-paper backdrop-blur-xl">
        <div className="flex h-[var(--nav-h)] items-center justify-between px-gutter">
          <Link href="/" aria-label="olik, home" className="flex min-h-12 items-center">
            <Wordmark className="text-[1.75rem]" />
          </Link>
          <nav aria-label="Main">
            <ul className="flex items-center gap-1 sm:gap-3">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`flex min-h-12 items-center rounded-full px-4 text-[1.0625rem] font-medium sm:px-5 sm:text-[1.125rem] ${
                      isActive(item.href) ? "bg-white/15 text-paper" : "text-paper/85 hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}
