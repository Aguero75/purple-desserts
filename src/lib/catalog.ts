import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";

export type MerchDTO = {
  id: string;
  brandId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
};

export function getCatalogImageUrl(imageUrl: string) {
  return imageUrl === "/placeholder-brand.png" ? "/placeholder-brand.svg" : imageUrl;
}

export function isOutOfStock(product: { inStock: boolean; variants?: Array<{ inStock: boolean }> }): boolean {
  if (!product.inStock) return true;
  if (product.variants && product.variants.length > 0) {
    return product.variants.every((variant) => !variant.inStock);
  }
  return false;
}

export function getEffectivePrice(
  item: { price: number; salePrice?: number | null; variants?: Array<{ price: number; salePrice?: number | null }> },
) {
  if (item.variants && item.variants.length > 0) {
    return item.variants.reduce(
      (minimum, variant) => Math.min(minimum, variant.salePrice ?? variant.price),
      Number.POSITIVE_INFINITY,
    );
  }
  return item.salePrice ?? item.price;
}

export const getVisibleBrands = unstable_cache(
  async () =>
    prisma.brand.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
  ["visible-brands"],
  { tags: ["brands"], revalidate: 60 },
);

export const getVisibleBrandBySlug = unstable_cache(
  async (slug: string) =>
    prisma.brand.findFirst({
      where: { slug, published: true },
    }),
  ["visible-brand-by-slug"],
  { tags: ["brands"], revalidate: 60 },
);

export const getVisibleProducts = unstable_cache(
  async () =>
    prisma.product.findMany({
      where: { status: "PUBLISHED", brand: { published: true } },
      include: { brand: true, variants: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
  ["visible-products"],
  { tags: ["products", "brands"], revalidate: 60 },
);

export const getVisibleProductBySlug = unstable_cache(
  async (slug: string) =>
    prisma.product.findFirst({
      where: { slug, status: "PUBLISHED", brand: { published: true } },
      include: { brand: true, variants: true },
    }),
  ["visible-product-by-slug"],
  { tags: ["products", "brands"], revalidate: 60 },
);

export const getBestSellers = unstable_cache(
  async () =>
    prisma.product.findMany({
      where: { status: "PUBLISHED", brand: { published: true }, isBestSeller: true },
      include: { brand: true, variants: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      take: 4,
    }),
  ["visible-best-sellers"],
  { tags: ["products", "brands"], revalidate: 60 },
);

export function getVisibleMerchByBrand(brandId: string) {
  return unstable_cache(
    async (): Promise<MerchDTO[]> => {
      const items = await prisma.merch.findMany({
        where: {
          brandId,
          status: "PUBLISHED",
          brand: { published: true },
        },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      });
      return items.map((item) => ({
        id: item.id,
        brandId: item.brandId,
        name: item.name,
        description: item.description,
        price: item.price,
        imageUrl: item.imageUrl,
        inStock: item.inStock,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      }));
    },
    ["visible-merch-by-brand", brandId],
    { tags: ["merch"], revalidate: 60 },
  )();
}
