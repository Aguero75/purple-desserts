import {
  Envelope as Mail,
  MapPin,
  Phone,
} from "@phosphor-icons/react/ssr";
import { getSettings } from "@/lib/settings";
import { WholesaleForm } from "@/components/storefront/WholesaleForm";

export default async function ContactPage() {
  const settings = await getSettings();
  const phoneLink = settings?.contactPhone?.replace(/[^\d+]/g, "");

  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-2">
      <section>
        <h1 className="text-4xl font-bold">Contact</h1>
        <div className="mt-6 grid gap-4">
          {settings?.address && (
            <p className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-royal-purple" aria-hidden="true" />
              <span>{settings.address}</span>
            </p>
          )}
          {settings?.contactPhone && (
            <a className="flex items-center gap-3 hover:text-royal-purple" href={`tel:${phoneLink}`}>
              <Phone className="h-5 w-5 shrink-0 text-royal-purple" aria-hidden="true" />
              <span>{settings.contactPhone}</span>
            </a>
          )}
          {settings?.contactEmail && (
            <a className="flex items-center gap-3 hover:text-royal-purple" href={`mailto:${settings.contactEmail}`}>
              <Mail className="h-5 w-5 shrink-0 text-royal-purple" aria-hidden="true" />
              <span>{settings.contactEmail}</span>
            </a>
          )}
        </div>
      </section>
      <WholesaleForm />
    </main>
  );
}
