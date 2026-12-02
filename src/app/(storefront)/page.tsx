import Image from "next/image";
import Link from "next/link";
import { getBestSellers, getVisibleBrands } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";
import { BestSellers } from "@/components/storefront/BestSellers";
import { WholesaleForm } from "@/components/storefront/WholesaleForm";

export const revalidate = 60;

export default async function HomePage() {
  const [brands, bestSellers, posts] = await Promise.all([
    getVisibleBrands(),
    getBestSellers(),
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      take: 3,
    }),
  ]);

  return (
    <main>
      <section className="relative min-h-[420px] overflow-hidden bg-[var(--pd-purple)] text-white">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-20">
          <div className="max-w-xl">
            <p className="font-semibold">Making Celebrations Sweeter</p>
            <h1 className="mt-3 font-[family-name:var(--font-baloo)] text-5xl font-extrabold md:text-7xl">Purple Desserts</h1>
            <p className="mt-4 text-lg">Gummies, vibes and treats for every celebration.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="brands-heading">
        <h2 id="brands-heading" className="text-3xl font-bold">Our brands</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {brands.map((brand) => (
            <Link href={`/brands/${brand.slug}`} key={brand.id} className="overflow-hidden rounded-2xl border">
              {brand.cardImageUrl || brand.heroUrl ? (
                <Image src={brand.cardImageUrl || brand.heroUrl} alt={brand.name} width={800} height={450} sizes="(max-width: 640px) 100vw, 50vw" className="h-64 w-full object-cover" />
              ) : null}
              <div className="p-5" style={{ background: brand.bgColor, color: brand.textColor }}>
                <h3 className="text-2xl font-bold">{brand.name}</h3>
                <p>{brand.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="best-heading">
        <h2 id="best-heading" className="text-3xl font-bold">Best sellers</h2>
        <BestSellers initialItems={bestSellers.map((product) => ({
          id: product.id,
          slug: product.slug,
          name: product.name,
          brandName: product.brand.name,
          brandSlug: product.brand.slug,
          image: product.images[0] ?? null,
          effectivePrice: product.variants.length
            ? Math.min(...product.variants.map((v) => v.salePrice ?? v.price))
            : product.salePrice ?? product.price,
          outOfStock: !product.inStock || (product.variants.length > 0 && product.variants.every((v) => !v.inStock)),
        }))} />
      </section>

      <section className="bg-[#fffafc] px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">About Purple Desserts</h2>
            <p className="mt-4">Purple Desserts creates joyful confectionery for celebrations across Lagos and beyond.</p>
          </div>
          <WholesaleForm />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="posts-heading">
        <h2 id="posts-heading" className="text-3xl font-bold">Latest news</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <article className="rounded border p-5" key={post.id}>
              <p className="text-sm">{post.publishedAt ? formatLagosDate(post.publishedAt) : ""}</p>
              <h3 className="mt-2 text-xl font-bold">{post.title}</h3>
              <p className="mt-2">{post.excerpt}</p>
              <Link className="mt-4 inline-block underline" href={`/news/${post.slug}`}>Read more</Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
