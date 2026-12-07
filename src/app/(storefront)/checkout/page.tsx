import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { getSettings } from "@/lib/settings";
import { CheckoutForm } from "@/components/storefront/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <main className="flex-1 bg-lavender-mist py-10 md:py-section">
      <div className="max-w-5xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-light-surface px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors duration-state-change"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to shop</span>
            </Link>
          </div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple">
            Checkout
          </h1>
        </div>
        <CheckoutForm deliveryNote={settings?.deliveryNote ?? ""} />
      </div>
    </main>
  );
}
