import Image from "next/image";
import { LogoLoader } from "@/components/LogoLoader";
import { getVisibleMerchByBrand, type MerchDTO } from "@/lib/catalog";
import { formatNaira } from "@/lib/money";
import { MerchAddToCartButton } from "./MerchAddToCartButton";

export function MerchSkeleton() {
  return (
    <div className="flex min-h-48 items-center justify-center">
      <LogoLoader label="Loading merchandise" size="md" />
    </div>
  );
}

export function MerchCard({ item }: { item: MerchDTO }) {
  return (
    <article className="overflow-hidden rounded-xl border" style={{ background: "var(--brand-bg)", color: "var(--brand-text)" }}>
      <Image src={item.imageUrl} alt={item.name} width={600} height={600} sizes="(max-width: 768px) 100vw, 33vw" className="aspect-square w-full object-cover" />
      <div className="p-4">
        <h3 className="text-xl font-bold">{item.name}</h3>
        <p className="mt-2">{item.description}</p>
        <p className="mt-3 font-bold">{formatNaira(item.price)}</p>
        <MerchAddToCartButton
          item={item}
          className="mt-4 w-full rounded px-4 py-2 text-center font-bold disabled:opacity-60"
          style={{ background: "var(--brand-accent)", color: "var(--brand-on-accent)" }}
        />
      </div>
    </article>
  );
}

export async function MerchShelf({ brandId }: { brandId: string }) {
  const merchItems = await getVisibleMerchByBrand(brandId);
  if (merchItems.length === 0) return <p style={{ color: "var(--brand-text)" }}>No merchandise available for this brand currently.</p>;
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {merchItems.map((item) => (
        <MerchCard key={item.id} item={item} />
      ))}
    </div>
  );
}
