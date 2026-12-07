"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Envelope,
  Package,
  TShirt,
  UsersThree,
  List as Menu,
  X,
} from "@phosphor-icons/react";
import styles from "./DrJigglesBrandPage.module.css";

const links = [
  { href: "#meet-the-gang", label: "Meet the gang", icon: UsersThree },
  { href: "#gummies", label: "Gummies", icon: Package },
  { href: "#contact", label: "Contact", icon: Envelope },
  { href: "#merch", label: "Merch", icon: TShirt, action: true },
];

export function DrJigglesNavigation() {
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
          <Link href="#top" className={styles.brandLogo} aria-label="Dr. Jiggles home">
            <Image
              src="/brands/dr-jiggles/logo.png"
              alt="Dr. Jiggles Jelly Blast"
              width={340}
              height={175}
              priority
            />
          </Link>
        </div>

        <nav className={styles.desktopNav} aria-label="Dr. Jiggles navigation">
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
          aria-controls="dr-jiggles-mobile-nav"
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="dr-jiggles-mobile-nav"
            className={styles.mobileNav}
            aria-label="Mobile Dr. Jiggles navigation"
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
