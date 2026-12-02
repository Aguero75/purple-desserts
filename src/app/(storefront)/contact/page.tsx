import { getSettings } from "@/lib/settings";
import { WholesaleForm } from "@/components/storefront/WholesaleForm";

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-2">
      <section>
        <h1 className="text-4xl font-bold">Contact</h1>
        <p className="mt-4">{settings?.address}</p>
        <p>{settings?.contactPhone}</p>
        <p>{settings?.contactEmail}</p>
      </section>
      <WholesaleForm />
    </main>
  );
}
