import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Envelope as Mail,
  MapPin,
  Phone,
} from "@phosphor-icons/react/ssr";
import { getSettings } from "@/lib/settings";
import { CartProvider } from "@/components/storefront/CartProvider";
import { StorefrontNavbar } from "@/components/storefront/StorefrontNavbar";
import { StorefrontRouteChrome } from "@/components/storefront/StorefrontRouteChrome";
import { PageEntrance } from "@/components/storefront/StorefrontMotion";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const socials = settings?.socials ?? {};

  return (
    <CartProvider>
      <StorefrontRouteChrome
        header={
          <>
        {/* Top Announcement Bar */}
        <div className="w-full bg-bubblegum-pink text-on-bubblegum-pink py-2 px-4 text-center">
          <p className="font-body text-xs sm:text-body-sm">
            {settings?.announcementBar || "Wholesale enquiries are open."}{" "}
            <Link
              href="/#wholesale"
              className="underline underline-offset-2 font-semibold hover:opacity-80"
            >
              Become a stockist
              <ArrowRight className="ml-1 inline-block h-3 w-3" aria-hidden="true" />
            </Link>
          </p>
        </div>

        {/* Navigation Bar */}
        <StorefrontNavbar />
          </>
        }
        footer={
        <footer
          id="contact"
          className="bg-gradient-to-b from-royal-purple to-royal-purple-bright text-light-on-primary"
        >
          <div className="w-full overflow-hidden leading-none bg-lavender-mist">
            <svg
              viewBox="0 0 1440 72"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-10 md:h-16 block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 72C360 0 1080 0 1440 72V72H0V72Z"
                className="fill-royal-purple"
              />
            </svg>
          </div>

          <div className="max-w-6xl mx-auto px-4 sm:px-page-margin pt-10 pb-8 flex flex-col gap-gutter-xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-gutter-xl">
              {/* Brand Info */}
              <div className="sm:col-span-2 lg:col-span-1 flex flex-col gap-gutter-md">
                <Link href="/" className="flex items-center gap-gutter-sm">
                  <Image
                    src="/assets/purple_logo.jpeg"
                    alt="Purple Desserts logo"
                    width={36}
                    height={36}
                    sizes="36px"
                    className="h-9 w-9 rounded-lg object-cover shrink-0"
                  />
                  <span className="font-headline text-title-md text-light-on-primary">
                    Purple Desserts
                  </span>
                </Link>
                <div className="flex flex-col gap-gutter-xs font-body text-body-sm text-lavender-light">
                  <p>{settings?.businessName ?? "Purple Desserts Limited"}</p>
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{settings?.address || "[ADDRESS], Lagos, Nigeria"}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{settings?.contactPhone || "[PHONE NUMBER]"}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{settings?.contactEmail || "[EMAIL ADDRESS]"}</span>
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <a
                    href={socials.instagram || "#contact"}
                    rel={socials.instagram ? "noopener noreferrer" : undefined}
                    aria-label="Instagram"
                    className="w-9 h-9 rounded-md bg-light-surface text-royal-purple flex items-center justify-center hover:bg-bubblegum-pink transition-colors duration-state-change"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
                    </svg>
                  </a>
                  <a
                    href={socials.tiktok || "#contact"}
                    rel={socials.tiktok ? "noopener noreferrer" : undefined}
                    aria-label="TikTok"
                    className="w-9 h-9 rounded-md bg-light-surface text-royal-purple flex items-center justify-center hover:bg-bubblegum-pink transition-colors duration-state-change"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M16.6 5.82s.51.5 0 0A4.278 4.278 0 0 1 15.54 3h-3.09v12.4a2.592 2.592 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
                    </svg>
                  </a>
                  <a
                    href={socials.x || "#contact"}
                    rel={socials.x ? "noopener noreferrer" : undefined}
                    aria-label="X"
                    className="w-9 h-9 rounded-md bg-light-surface text-royal-purple flex items-center justify-center hover:bg-bubblegum-pink transition-colors duration-state-change"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href={socials.facebook || "#contact"}
                    rel={socials.facebook ? "noopener noreferrer" : undefined}
                    aria-label="Facebook"
                    className="w-9 h-9 rounded-md bg-light-surface text-royal-purple flex items-center justify-center hover:bg-bubblegum-pink transition-colors duration-state-change"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Company */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-lg text-light-on-primary">Company</h3>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-lavender-light">
                  <li>
                    <Link href="/about" className="hover:text-light-on-primary">
                      About us
                    </Link>
                  </li>
                  <li>
                    <Link href="/#wholesale" className="hover:text-light-on-primary">
                      Wholesale
                    </Link>
                  </li>
                  <li>
                    <Link href="/news" className="hover:text-light-on-primary">
                      News
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="hover:text-light-on-primary">
                      Careers
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Our brands */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-lg text-light-on-primary">Our brands</h3>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-lavender-light">
                  <li>
                    <Link href="/#brands" className="hover:text-light-on-primary">
                      Dr. Jiggles Gummies
                    </Link>
                  </li>
                  <li>
                    <Link href="/#brands" className="hover:text-light-on-primary">
                      VIBES
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Policies */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-lg text-light-on-primary">Policies</h3>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-lavender-light">
                  <li>
                    <Link href="/privacy" className="hover:text-light-on-primary">
                      Privacy policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:text-light-on-primary">
                      Terms of service
                    </Link>
                  </li>
                  <li>
                    <Link href="/cookies" className="hover:text-light-on-primary">
                      Cookie policy
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Trust marks */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-lg text-light-on-primary">Trust marks</h3>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <div className="w-20 h-20 rounded-full border border-lavender-eyebrow/40 flex items-center justify-center p-2 text-center">
                    <span className="font-mono text-mono-sm text-lavender-light">
                      {settings?.nafdacNumber || "[NAFDAC REG NO.]"}
                    </span>
                  </div>
                  <div className="w-20 h-20 rounded-full border border-lavender-eyebrow/40 flex items-center justify-center p-2 text-center">
                    <span className="font-mono text-mono-sm text-lavender-light">
                      [SONCAP]
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-lavender-eyebrow/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-center sm:text-left text-lavender-light font-body text-body-sm">
              <p>© 2026 Purple Desserts Limited. All rights reserved.</p>
              <p>A Lagos-made company.</p>
            </div>
          </div>
        </footer>
        }
      >
        <PageEntrance>{children}</PageEntrance>
      </StorefrontRouteChrome>
    </CartProvider>
  );
}
