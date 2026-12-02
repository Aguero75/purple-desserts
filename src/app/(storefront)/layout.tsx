import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { CartProvider } from "@/components/storefront/CartProvider";
import { CartDrawer } from "@/components/storefront/CartDrawer";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const socials = settings?.socials ?? {};

  return (
    <CartProvider>
      {settings?.announcementBar && (
        <div className="bg-[var(--pd-pink)] px-4 py-2 text-center text-sm font-semibold text-white">
          {settings.announcementBar}
        </div>
      )}
      <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="font-[family-name:var(--font-baloo)] text-xl font-extrabold text-[var(--pd-purple)]">
            Purple Desserts
          </Link>
          <nav className="flex items-center gap-4 text-sm font-semibold" aria-label="Main navigation">
            <Link href="/news">News</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <CartDrawer />
          </nav>
        </div>
      </header>
      {children}
      <footer className="mt-16 border-t bg-[#fffafc]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <p className="font-[family-name:var(--font-baloo)] text-lg font-bold">{settings?.businessName ?? "Purple Desserts"}</p>
            <p>{settings?.address}</p>
          </div>
          <div>
            <p>{settings?.contactPhone}</p>
            <p>{settings?.contactEmail}</p>
            {settings?.nafdacNumber && <p>NAFDAC: {settings.nafdacNumber}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            {socials.instagram && <a href={socials.instagram} rel="noopener noreferrer">Instagram</a>}
            {socials.tiktok && <a href={socials.tiktok} rel="noopener noreferrer">TikTok</a>}
            {socials.facebook && <a href={socials.facebook} rel="noopener noreferrer">Facebook</a>}
            {socials.x && <a href={socials.x} rel="noopener noreferrer">X</a>}
            <Link href="/contact">Careers</Link>
          </div>
        </div>
      </footer>
    </CartProvider>
  );
}
