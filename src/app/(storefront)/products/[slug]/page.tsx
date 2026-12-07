import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import { notFound } from "next/navigation";
import { getCatalogImageUrl, getVisibleProductBySlug, getVisibleProducts, isOutOfStock } from "@/lib/catalog";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "@/components/storefront/AddToCartButton";
import { Reveal } from "@/components/storefront/StorefrontMotion";
import { VariantPicker } from "@/components/storefront/VariantPicker";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getVisibleProducts()).map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getVisibleProductBySlug(slug);
  if (!product) return {};
  return {
    title: `${product.name} | Purple Desserts`,
    description: product.description,
    openGraph: { title: product.name, description: product.description, images: product.images.map(getCatalogImageUrl) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getVisibleProductBySlug(slug);
  if (!product) notFound();
  const outOfStock = isOutOfStock(product);
  const effectivePrices = product.variants.length
    ? product.variants.map((variant) => variant.salePrice ?? variant.price)
    : [product.salePrice ?? product.price];
  const low = Math.min(...effectivePrices);
  const high = Math.max(...effectivePrices);
  const original = product.variants.length ? Math.max(...product.variants.map((variant) => variant.price)) : product.price;
  const hasSale = low < original;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map(getCatalogImageUrl),
    brand: { "@type": "Brand", name: product.brand.name },
    offers: product.variants.length
      ? { "@type": "AggregateOffer", lowPrice: (low / 100).toFixed(2), highPrice: (high / 100).toFixed(2), priceCurrency: "NGN", availability: outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" }
      : { "@type": "Offer", price: (low / 100).toFixed(2), priceCurrency: "NGN", availability: outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" },
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-light-surface px-4 py-2 font-label text-label-md text-royal-purple transition-colors hover:bg-lavender-tint"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to shop
      </Link>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="grid gap-10 md:grid-cols-2">
        <div className="grid gap-3">
          {(product.images.length ? product.images : ["/placeholder-brand.svg"]).map((image, index) => (
            <Reveal key={image} image className="w-full">
                <Image src={getCatalogImageUrl(image)} alt={`${product.name}${index ? ` view ${index + 1}` : ""}`} width={900} height={900} sizes="(max-width: 768px) 100vw, 50vw" priority={index === 0} className="aspect-square w-full rounded-xl object-cover" />
            </Reveal>
          ))}
        </div>
        <div>
          <p className="text-sm font-semibold">{product.brand.name}</p>
          <h1 className="mt-2 text-4xl font-bold">{product.name}</h1>
          <p className="mt-4 whitespace-pre-wrap">{product.description}</p>
          <div className="mt-6 text-2xl font-bold">
            {product.variants.length > 0 && <span className="mr-2 text-base">From</span>}
            {hasSale && <span className="mr-2 text-lg line-through">{formatNaira(original)}</span>}
            <span>{formatNaira(low)}</span>
          </div>
          {product.variants.length > 0 && (
            <VariantPicker
              productId={product.id}
              productName={product.name}
              productImage={product.images[0] ? getCatalogImageUrl(product.images[0]) : null}
              variants={product.variants.map((variant) => ({
                id: variant.id,
                label: variant.label,
                price: variant.price,
                salePrice: variant.salePrice,
                inStock: variant.inStock,
              }))}
              outOfStock={outOfStock}
            />
          )}
          {product.variants.length === 0 && (
            <AddToCartButton
              productId={product.id}
              outOfStock={outOfStock}
              meta={{
                name: product.name,
                price: product.salePrice ?? product.price,
                image: product.images[0] ? getCatalogImageUrl(product.images[0]) : null,
              }}
            />
          )}
        </div>
      </div>
    </main>
  );
}
