"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Bag,
  Envelope,
  Info,
  List as Menu,
  Newspaper,
  Sparkle,
  Storefront,
  X,
} from "@phosphor-icons/react";
import { CartDrawer } from "@/components/storefront/CartDrawer";

const NAV_LINKS = [
  { href: "/#brands", label: "Our Brands", icon: Sparkle },
  { href: "/#best-sellers", label: "Best Sellers", icon: Bag },
  { href: "/#about", label: "About", icon: Info },
  { href: "/#wholesale", label: "Wholesale", icon: Storefront },
  { href: "/#news", label: "News", icon: Newspaper },
  { href: "/#contact", label: "Contact", icon: Envelope },
];

export function StorefrontNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className="sticky top-0 z-40 bg-royal-purple text-light-on-primary shadow-sm">
      <nav
        aria-label="Primary navigation"
        className="max-w-6xl mx-auto px-4 sm:px-page-margin py-4 sm:py-5 flex items-center justify-between gap-gutter-sm sm:gap-gutter-md"
      >
        <Link
          href="/"
          className="flex items-center gap-gutter-sm shrink-0"
          onClick={() => setMenuOpen(false)}
        >
          <Image
            src="/assets/purple_logo.jpeg"
            alt="Purple Desserts logo"
            width={40}
            height={40}
            sizes="40px"
            priority
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg object-cover shrink-0"
          />
          <span className="font-headline text-base sm:text-title-lg text-light-on-primary whitespace-nowrap">
            Purple Desserts
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-gutter-lg">
          {NAV_LINKS.map(({ icon: Icon, ...link }) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-lavender-light hover:text-light-on-primary transition-colors duration-state-change whitespace-nowrap"
            >
              <Icon size={16} aria-hidden="true" />
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-gutter-sm shrink-0">
          <CartDrawer />
          <Link
            href="/#wholesale"
            className="hidden sm:inline-flex items-center justify-center gap-2 shrink-0 rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-5 py-2 font-label text-label-lg transition-transform duration-state-change ease-state-change hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary"
          >
            Wholesale
            <Storefront size={18} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-lavender-light/40 text-light-on-primary hover:bg-light-on-primary/10 transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bubblegum-pink"
          >
            {menuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      <MotionConfig reducedMotion="user">
        <AnimatePresence initial={false}>
          {menuOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-lavender-eyebrow/20 bg-royal-purple px-4 sm:px-page-margin pb-6 pt-3"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map(({ icon: Icon, ...link }) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-label text-label-lg text-lavender-light hover:bg-light-on-primary/10 hover:text-light-on-primary transition-colors duration-state-change"
                >
                  <Icon size={18} aria-hidden="true" />
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-lavender-eyebrow/20 sm:hidden">
              <Link
                href="/#wholesale"
                onClick={() => setMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-5 py-2.5 font-label text-label-lg transition-transform duration-state-change ease-state-change hover:scale-[1.01]"
              >
                Wholesale
                <Storefront size={18} aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
