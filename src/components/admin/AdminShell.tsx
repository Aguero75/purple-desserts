"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/actions/auth";

const links = [
  ["Dashboard", "/admin/dashboard"],
  ["Brands", "/admin/brands"],
  ["Products", "/admin/products"],
  ["Merch", "/admin/merch"],
  ["Posts", "/admin/posts"],
  ["Orders", "/admin/orders"],
  ["Walk-in", "/admin/walk-in"],
  ["Promos", "/admin/promos"],
  ["Enquiries", "/admin/enquiries"],
  ["Settings", "/admin/settings"],
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin/login") return <>{children}</>;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="border-b bg-white p-4 md:min-h-screen md:border-b-0 md:border-r">
        <Link className="font-bold text-purple-700" href="/admin/dashboard">
          Purple Desserts
        </Link>
        <nav className="mt-4 flex flex-wrap gap-2 md:flex-col" aria-label="Admin navigation">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className={`rounded px-3 py-2 text-sm ${pathname.startsWith(href) ? "bg-purple-100 text-purple-900" : "hover:bg-gray-100"}`}
            >
              {label}
            </Link>
          ))}
          <form action={signOut}>
            <button className="rounded px-3 py-2 text-sm hover:bg-gray-100" type="submit">
              Sign out
            </button>
          </form>
        </nav>
      </aside>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
