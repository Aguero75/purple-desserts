import { revalidateTag } from "next/cache";

export function revalidateBrands() {
  revalidateTag("brands");
}

export function revalidateProducts() {
  revalidateTag("products");
}

export function revalidateMerch() {
  revalidateTag("merch");
}

export function revalidatePosts() {
  revalidateTag("posts");
}

export function revalidateSettings() {
  revalidateTag("settings");
}

export function revalidateCatalog() {
  revalidateBrands();
  revalidateProducts();
  revalidateMerch();
}
