import { NextResponse } from "next/server";
import { getVisibleProducts } from "@/lib/catalog";
import { formatNaira } from "@/lib/money";

export const revalidate = 60;

export async function GET() {
  const products = await getVisibleProducts();
  return NextResponse.json({
    products: products.map((product) => {
      const effectivePrices = product.variants.length
        ? product.variants.map((variant) => variant.salePrice ?? variant.price)
        : [product.salePrice ?? product.price];
      const effectivePrice = Math.min(...effectivePrices);
      const outOfStock = !product.inStock || (product.variants.length > 0 && product.variants.every((variant) => !variant.inStock));
      const defaultVariantId = product.variants.length > 0
        ? (product.variants.find((variant) => variant.inStock)?.id ?? product.variants[0].id)
        : null;
      return {
        id: product.id,
        slug: product.slug,
        name: product.name,
        brandName: product.brand.name,
        brandSlug: product.brand.slug,
        image: product.images[0] ?? null,
        effectivePrice,
        effectivePriceLabel: formatNaira(effectivePrice),
        outOfStock,
        defaultVariantId,
      };
    }),
  });
}
