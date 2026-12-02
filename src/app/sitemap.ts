import type { MetadataRoute } from "next";
import { getVisibleBrands, getVisibleProducts } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
  const [brands, products, posts] = await Promise.all([
    getVisibleBrands(),
    getVisibleProducts(),
    prisma.post.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
  ]);
  const entries: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/news`, changeFrequency: "weekly", priority: 0.7 },
    ...["about", "contact", "privacy", "terms", "cookies"].map((slug) => ({ url: `${baseUrl}/${slug}`, changeFrequency: "monthly" as const, priority: 0.4 })),
    ...brands.map((brand) => ({ url: `${baseUrl}/brands/${brand.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((product) => ({ url: `${baseUrl}/products/${product.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...posts.map((post) => ({ url: `${baseUrl}/news/${post.slug}`, lastModified: post.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
  return entries;
}
