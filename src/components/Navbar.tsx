"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "#home", id: "home" },
  { label: "Work", href: "#work", id: "work" },
  { label: "About", href: "#about", id: "about" },
  { label: "Services", href: "#services", id: "services" },
  { label: "Contact", href: "#contact", id: "contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const offsets = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Number.POSITIVE_INFINITY };
        return { id: item.id, top: Math.abs(el.getBoundingClientRect().top - 120) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0]) {
        setActiveId(offsets[0].id);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-midnight/85 backdrop-blur-md border-b border-[rgba(149,172,192,0.14)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8"
      >
        <a
          href="#home"
          className="font-display text-lg font-bold tracking-[0.08em] text-text-primary transition-colors hover:text-ice-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ice-blue"
        >
          ROHIT®
        </a>

        {/* Desktop Links */}
        <ul className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={`relative py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ice-blue ${
                    isActive
                      ? "text-text-primary"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      className="absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-ice-blue"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="hidden md:flex items-center">
          <a
            href="#contact"
            className="inline-flex items-center justify-center rounded-xl border border-[rgba(149,172,192,0.28)] bg-navy/80 px-4 py-2 font-mono text-xs font-medium tracking-[0.12em] text-text-primary transition-all hover:border-[rgba(149,172,192,0.5)] hover:bg-slate-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ice-blue"
          >
            LET&apos;S COLLABORATE
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex md:hidden items-center justify-center rounded-xl border border-[rgba(149,172,192,0.18)] bg-dark-navy/80 p-2 text-text-primary transition-colors hover:border-[rgba(149,172,192,0.4)]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="md:hidden overflow-hidden border-b border-[rgba(149,172,192,0.14)] bg-deep-black/95 backdrop-blur-md"
          >
            <div className="flex flex-col gap-2 px-5 py-5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={`rounded-xl px-3 py-2.5 text-base font-medium transition-colors ${
                      isActive
                        ? "bg-navy text-text-primary"
                        : "text-text-secondary hover:bg-dark-navy hover:text-text-primary"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              <a
                href="#contact"
                onClick={handleLinkClick}
                className="mt-2 inline-flex items-center justify-center rounded-xl border border-[rgba(149,172,192,0.3)] bg-navy px-4 py-3 font-mono text-xs font-medium tracking-[0.12em] text-text-primary"
              >
                LET&apos;S COLLABORATE
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
