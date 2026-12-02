import { getSettings } from "@/lib/settings";
import { CheckoutForm } from "@/components/storefront/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-8 text-4xl font-bold">Checkout</h1>
      <CheckoutForm deliveryNote={settings?.deliveryNote ?? ""} />
    </main>
  );
}
