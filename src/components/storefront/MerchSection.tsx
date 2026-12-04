import Image from "next/image";
import Link from "next/link";
import { LogoLoader } from "@/components/LogoLoader";
import { getVisibleMerchByBrand, type MerchDTO } from "@/lib/catalog";
import { getSettings, buildWhatsAppLink } from "@/lib/settings";
import { formatNaira } from "@/lib/money";

export function MerchSkeleton() {
  return (
    <div className="flex min-h-48 items-center justify-center">
      <LogoLoader label="Loading merchandise" size="md" />
    </div>
  );
}

export function MerchCard({ item, brandName, whatsapp }: { item: MerchDTO; brandName: string; whatsapp?: string }) {
  const message = `Hi Purple Desserts, I would like to order: ${item.name} (${brandName}), ${formatNaira(item.price)}.`;
  const link = buildWhatsAppLink(whatsapp, message);
  return (
    <article className="overflow-hidden rounded-xl border" style={{ background: "var(--brand-bg)", color: "var(--brand-text)" }}>
      <Image src={item.imageUrl} alt={item.name} width={600} height={600} sizes="(max-width: 768px) 100vw, 33vw" className="aspect-square w-full object-cover" />
      <div className="p-4">
        <h3 className="text-xl font-bold">{item.name}</h3>
        <p className="mt-2">{item.description}</p>
        <p className="mt-3 font-bold">{formatNaira(item.price)}</p>
        {item.inStock ? (
          link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded px-4 py-2 text-center font-bold" style={{ background: "var(--brand-accent)", color: "var(--brand-on-accent)" }}>
              Buy
            </a>
          ) : (
            <Link href="/contact" className="mt-4 block rounded px-4 py-2 text-center font-bold" style={{ background: "var(--brand-accent)", color: "var(--brand-on-accent)" }}>
              Buy
            </Link>
          )
        ) : (
          <button disabled className="mt-4 w-full rounded border px-4 py-2 opacity-60">Out of stock</button>
        )}
      </div>
    </article>
  );
}

export async function MerchShelf({ brandId, brandName }: { brandId: string; brandName: string }) {
  const [merchItems, settings] = await Promise.all([getVisibleMerchByBrand(brandId), getSettings()]);
  if (merchItems.length === 0) return <p style={{ color: "var(--brand-text)" }}>No merchandise available for this brand currently.</p>;
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {merchItems.map((item) => (
        <MerchCard key={item.id} item={item} brandName={brandName} whatsapp={settings?.socials.whatsapp} />
      ))}
    </div>
  );
}
