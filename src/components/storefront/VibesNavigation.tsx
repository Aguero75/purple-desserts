"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Package,
  Question,
  ShoppingCart,
  Sparkle,
  List as Menu,
  X,
} from "@phosphor-icons/react";
import styles from "./VibesBrandPage.module.css";

const links = [
  { href: "#our-story", label: "Our story", icon: Sparkle },
  { href: "#the-range", label: "The range", icon: Package },
  { href: "#faq", label: "FAQ", icon: Question },
  { href: "#order", label: "Order", icon: ShoppingCart, action: true },
];

export function VibesNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <div className={styles.headerBrand}>
          <Link
            href="/"
            className={styles.backLink}
            aria-label="Back to the Purple Desserts homepage"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            <span>Back to Purple Desserts</span>
          </Link>
          <Link href="#top" className={styles.wordmark} aria-label="VIBES home">
            VIBES
          </Link>
        </div>

        <nav className={styles.desktopNav} aria-label="VIBES navigation">
          {links.map(({ icon: Icon, ...link }) => (
            <Link
              key={link.href}
              href={link.href}
              className={link.action ? styles.navAction : styles.navLink}
            >
              <Icon size={15} aria-hidden="true" />
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className={styles.menuToggle}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="vibes-mobile-nav"
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="vibes-mobile-nav"
            className={styles.mobileNav}
            aria-label="Mobile VIBES navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {links.map(({ icon: Icon, ...link }) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={link.action ? styles.mobileNavAction : styles.mobileNavLink}
              >
                <Icon size={15} aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
