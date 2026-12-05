import type { CartLine } from "@/components/storefront/CartProvider";

const MERCH_CART_PREFIX = "merch:";

export function getMerchIdFromCartId(productId: string) {
  return productId.startsWith(MERCH_CART_PREFIX)
    ? productId.slice(MERCH_CART_PREFIX.length)
    : null;
}

export function createMerchCartLine(item: {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
}): CartLine {
  return {
    productId: `${MERCH_CART_PREFIX}${item.id}`,
    variantId: null,
    quantity: 1,
    meta: {
      name: item.name,
      price: item.price,
      image: item.imageUrl,
    },
  };
}

export function getMerchCartName(name: string) {
  return /blind box/i.test(name)
    ? `${name} (character chosen at random, based on availability)`
    : name;
}
