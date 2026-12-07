"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Package,
  Settings,
  Shirt,
  ShoppingCart,
  Store,
  Tags,
  Ticket,
  X,
} from "lucide-react";
import { signOut } from "@/actions/auth";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Brands", href: "/admin/brands", icon: Tags },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Merch", href: "/admin/merch", icon: Shirt },
  { label: "Posts", href: "/admin/posts", icon: Newspaper },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Walk-in", href: "/admin/walk-in", icon: Store },
  { label: "Promos", href: "/admin/promos", icon: Ticket },
  { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    if (pathname === "/admin/login") return;

    const root = document.documentElement;
    root.classList.add("admin-scrollbar-hidden");
    return () => root.classList.remove("admin-scrollbar-hidden");
  }, [pathname]);

  if (pathname === "/admin/login") return <>{children}</>;

  return (
    <div className="min-h-screen bg-lavender-mist text-ink-purple md:grid md:h-screen md:grid-cols-[256px_1fr] md:overflow-hidden">
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="light"
      />
      {/* Mobile Top Bar */}
      <header className="md:hidden bg-royal-purple text-light-on-primary px-4 py-3.5 flex items-center justify-between gap-3 sticky top-0 z-40 shadow-sm">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <Image
            src="/assets/purple_logo.jpeg"
            alt="Purple Desserts logo"
            width={32}
            height={32}
            sizes="32px"
            priority
            className="h-8 w-8 rounded-lg object-cover shrink-0"
          />
          <span className="font-headline text-title-md text-light-on-primary">Purple Desserts</span>
          <span className="rounded-full bg-light-on-primary/15 px-2 py-0.5 font-label text-[10px] uppercase tracking-wider text-lavender-eyebrow">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
          className="w-9 h-9 rounded-full border border-lavender-light/35 flex items-center justify-center text-light-on-primary hover:bg-light-on-primary/10 transition-colors"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "block" : "hidden"
        } admin-scrollbar-hidden md:flex md:flex-col md:justify-between bg-gradient-to-b from-royal-purple to-royal-purple-bright text-light-on-primary p-4 md:p-5 md:min-h-screen md:sticky md:top-0 md:h-screen md:overflow-y-auto`}
      >
        <div>
          <Link
            className="hidden md:flex items-center gap-2.5 px-2 py-1.5 mb-6"
            href="/admin/dashboard"
          >
            <Image
              src="/assets/purple_logo.jpeg"
              alt="Purple Desserts logo"
              width={36}
              height={36}
              sizes="36px"
              priority
              className="h-9 w-9 rounded-lg object-cover shrink-0"
            />
            <span className="font-headline text-title-lg text-light-on-primary">Purple Desserts</span>
          </Link>

          <p className="hidden md:block px-3 mb-2 font-label text-label-sm uppercase text-lavender-eyebrow">
            Management
          </p>

          <nav className="flex flex-col gap-1" aria-label="Admin navigation">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-label text-label-lg transition-colors duration-state-change ${
                    active
                      ? "bg-bubblegum-pink text-on-bubblegum-pink shadow-sm"
                      : "text-lavender-light hover:bg-light-on-primary/10 hover:text-light-on-primary"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-lavender-eyebrow/20 flex flex-col gap-1.5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 font-label text-label-md text-lavender-light hover:bg-light-on-primary/10 hover:text-light-on-primary transition-colors"
          >
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>View storefront</span>
          </Link>
          <form action={signOut}>
            <button
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2 font-label text-label-md text-lavender-light hover:bg-light-on-primary/10 hover:text-light-on-primary transition-colors text-left"
              type="submit"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-scrollbar-hidden min-w-0 p-4 sm:p-6 lg:p-8 md:h-screen md:min-h-0 md:overflow-y-auto">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
