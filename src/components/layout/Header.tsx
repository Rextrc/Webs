"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { Link } from "@/components/providers/TransitionProvider";
import { site } from "@/content/site";
import { EASE_IN_OUT_QUINT, EASE_OUT_EXPO } from "@/lib/motion";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  const lenis = useLenis();
  const menuButton = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(y > 160 && y > previous + 2 ? true : y < previous - 2 ? false : hidden);
  });

  // Close the menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a
        href="#main"
        className="eyebrow fixed left-4 top-4 z-[90] -translate-y-24 bg-paper px-3 py-3 text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 text-paper mix-blend-difference"
        animate={{ y: hidden && !open ? "-100%" : "0%" }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
      >
        <div className="flex h-[var(--nav-h)] items-center justify-between px-gutter">
          <Link href="/" aria-label="OLIK, home" className="relative z-10 -m-2 block p-2">
            <Wordmark className="h-[0.9rem] w-auto sm:h-4" weight={10} />
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-10">
              {NAV.map((item, i) => (
                <li key={item.href} className="flex items-baseline gap-2">
                  <span className="eyebrow text-[0.625rem] text-stone">0{i + 1}</span>
                  <Link
                    href={item.href}
                    className="link-line text-[0.8125rem] tracking-[0.02em]"
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={menuButton}
            type="button"
            className="relative z-10 -m-3 flex items-center gap-3 p-3 md:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="eyebrow">{open ? "Close" : "Menu"}</span>
            <span className="relative block h-2 w-5" aria-hidden>
              <motion.span
                className="absolute left-0 top-0 h-px w-full bg-current"
                animate={open ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
              />
              <motion.span
                className="absolute bottom-0 left-0 h-px w-full bg-current"
                animate={open ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
              />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink px-gutter pb-[var(--gutter)] pt-[calc(var(--nav-h)+2rem)] text-paper md:hidden"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.85, ease: EASE_IN_OUT_QUINT }}
          >
            <nav aria-label="Menu" className="flex flex-1 flex-col justify-center">
              <ul className="space-y-1">
                {[{ href: "/", label: "Index" }, ...NAV].map((item, i) => (
                  <li key={item.href} className="overflow-hidden">
                    <motion.div
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      exit={{ y: "-110%" }}
                      transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.25 + i * 0.07 }}
                      className="flex items-baseline gap-4"
                    >
                      <span className="eyebrow w-6 text-stone">0{i + 1}</span>
                      <Link
                        href={item.href}
                        className="display text-[clamp(3.25rem,17vw,6rem)]"
                        aria-current={pathname === item.href ? "page" : undefined}
                        onClick={() => item.href === pathname && setOpen(false)}
                      >
                        {item.label}
                        {pathname === item.href && <span className="serif-accent text-stone">.</span>}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="flex items-end justify-between border-t border-line pt-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="eyebrow link-line">
                Instagram @{site.instagram.handle}
              </a>
              <span className="eyebrow text-stone">{site.photographer}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
