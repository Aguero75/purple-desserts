"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function StorefrontRouteChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isCustomBrandPage =
    pathname === "/brands/dr-jiggles" || pathname === "/brands/vibes";

  return (
    <div className="flex min-h-screen flex-col">
      {!isCustomBrandPage && header}
      <div className="flex flex-1 flex-col">{children}</div>
      {!isCustomBrandPage && footer}
    </div>
  );
}
