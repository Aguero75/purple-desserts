import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  TShirt as Shirt,
} from "@phosphor-icons/react/ssr";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getCatalogImageUrl,
  getVisibleBrandBySlug,
  getVisibleBrands,
  getVisibleMerchByBrand,
  getVisibleProducts,
} from "@/lib/catalog";
import { ThemeProvider } from "@/components/storefront/ThemeProvider";
import { MeetTheGang } from "@/components/storefront/MeetTheGang";
import {
  MerchShelf,
  MerchSkeleton,
} from "@/components/storefront/MerchSection";
import { formatNaira } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import { DrJigglesBrandPage } from "@/components/storefront/DrJigglesBrandPage";
import { VibesBrandPage } from "@/components/storefront/VibesBrandPage";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getVisibleBrands()).map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getVisibleBrandBySlug(slug);
  if (!brand) return {};
  if (slug === "dr-jiggles") {
    return {
      title: "Dr. Jiggles and the Gang | What's Your Mood Today?",
      description:
        "Meet the Dr. Jiggles crew from everyday Lagos, discover Jelly Blast gummies and shop the official merch.",
      openGraph: {
        title: "Dr. Jiggles and the Gang — What's Your Mood Today?",
        description:
          brand.tagline ||
          "Meet the gang, discover Jelly Blast gummies and shop the official merch.",
        images: ["/brands/dr-jiggles/logo.png"],
      },
    };
  }
  if (slug === "vibes") {
    return {
      title: "VIBES — Honey. Chocolate. Crunch.",
      description:
        "VIBES nut clusters and snack bars, made in Lagos. Grab a pouch for the table or a bar for the pocket.",
      openGraph: {
        title: "VIBES — Honey. Chocolate. Crunch.",
        description:
          brand.tagline || "Nut clusters and snack bars, made in Nigeria.",
        images: ["/brands/vibes/hero-products.png"],
      },
    };
  }
  return {
    title: `${brand.name} | Purple Desserts`,
    description: brand.tagline,
    openGraph: {
      title: brand.name,
      description: brand.tagline,
      images: [getCatalogImageUrl(brand.heroUrl)],
    },
  };
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = await getVisibleBrandBySlug(slug);
  if (!brand) notFound();

  if (slug === "dr-jiggles") {
    const [allProducts, merchItems, settings] = await Promise.all([
      getVisibleProducts(),
      getVisibleMerchByBrand(brand.id),
      getSettings(),
    ]);
    const phone = settings?.contactPhone || "09135810050";
    const email =
      !settings?.contactEmail || settings.contactEmail.endsWith("@example.com")
        ? "purpledessertss@gmail.com"
        : settings.contactEmail;

    return (
      <DrJigglesBrandPage
        products={allProducts
          .filter((product) => product.brandId === brand.id)
          .map(({ name, slug: productSlug }) => ({ name, slug: productSlug }))}
        merchItems={merchItems}
        phone={phone}
        email={email}
      />
    );
  }

  if (slug === "vibes") {
    const [allProducts, settings] = await Promise.all([
      getVisibleProducts(),
      getSettings(),
    ]);
    const phone = settings?.contactPhone || "09135810050";
    const email =
      !settings?.contactEmail || settings.contactEmail.endsWith("@example.com")
        ? "purpledessertss@gmail.com"
        : settings.contactEmail;

    return (
      <VibesBrandPage
        products={allProducts
          .filter((product) => product.brandId === brand.id)
          .map(({ name, slug: productSlug, price, salePrice }) => ({
            name,
            slug: productSlug,
            price,
            salePrice,
          }))}
        phone={phone}
        email={email}
      />
    );
  }

  const heroImage = getCatalogImageUrl(brand.heroUrl);
  const [allProducts, brands] = await Promise.all([
    getVisibleProducts(),
    getVisibleBrands(),
  ]);
  const products = allProducts.filter(
    (product) => product.brandId === brand.id,
  );
  const crossLinks = brands.filter((item) => item.id !== brand.id);

  return (
    <ThemeProvider bgColor={brand.bgColor} accentColor={brand.accentColor}>
      <main
        style={{
          background: "var(--brand-bg)",
          color: "var(--brand-text)",
          minHeight: "70vh",
        }}
      >
        <Link href="/" className="inline-flex items-center gap-2 border-b px-4 py-3 text-sm font-bold">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Purple Desserts
        </Link>
        <section className="relative overflow-hidden">
          <Image
            src={heroImage}
            alt={brand.name}
            width={1600}
            height={700}
            sizes="100vw"
            priority
            className="h-[420px] w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/30" />
          <div className="absolute bottom-8 left-1/2 w-full max-w-6xl -translate-x-1/2 px-4 text-white">
            <h1 className="font-[family-name:var(--font-baloo)] text-5xl font-extrabold">
              {brand.name}
            </h1>
            {brand.tagline && <p className="mt-2 text-xl">{brand.tagline}</p>}
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-4 py-12">
          {brand.story && (
            <p className="max-w-3xl whitespace-pre-wrap text-lg">
              {brand.story}
            </p>
          )}
          <section className="mt-12" aria-labelledby="products-heading">
            <h2 id="products-heading" className="inline-flex items-center gap-2 text-3xl font-bold">
              <Package className="h-6 w-6" aria-hidden="true" />
              Products
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
              {products.map((product) => {
                const effectivePrices = product.variants.length
                  ? product.variants.map(
                      (variant) => variant.salePrice ?? variant.price,
                    )
                  : [product.salePrice ?? product.price];
                const price = Math.min(...effectivePrices);
                const outOfStock =
                  !product.inStock ||
                  (product.variants.length > 0 &&
                    product.variants.every((variant) => !variant.inStock));
                return (
                  <article
                    key={product.id}
                    className="overflow-hidden rounded-xl border bg-white text-black"
                  >
                    {product.images[0] && (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        width={600}
                        height={600}
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="aspect-square w-full object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h3 className="font-bold">{product.name}</h3>
                      <p>
                        {product.variants.length ? "From " : ""}
                        {formatNaira(price)}
                      </p>
                      {outOfStock ? (
                        <button
                          disabled
                          className="mt-3 rounded border px-4 py-2 opacity-60"
                        >
                          Out of stock
                        </button>
                      ) : (
                        <Link
                          href={`/products/${product.slug}`}
                          className="mt-3 inline-flex items-center gap-2 rounded px-4 py-2"
                          style={{
                            background: "var(--brand-accent)",
                            color: "var(--brand-on-accent)",
                          }}
                        >
                          View product
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
          <section className="mt-16" aria-labelledby="merch-heading">
            <h2 id="merch-heading" className="inline-flex items-center gap-2 text-3xl font-bold">
              <Shirt className="h-6 w-6" aria-hidden="true" />
              Merchandise
            </h2>
            <div className="mt-6">
              <Suspense fallback={<MerchSkeleton />}>
                <MerchShelf brandId={brand.id} />
              </Suspense>
            </div>
          </section>
          {slug === "dr-jiggles" && <MeetTheGang />}
          {crossLinks.length > 0 && (
            <nav className="mt-16 border-t pt-8" aria-label="Other brands">
              <h2 className="text-2xl font-bold">Explore other brands</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {crossLinks.map((item) => (
                  <Link
                    key={item.id}
                    href={`/brands/${item.slug}`}
                    className="rounded border px-4 py-2"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </nav>
          )}
        </div>
      </main>
    </ThemeProvider>
  );
}
