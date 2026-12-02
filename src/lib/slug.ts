import { prisma } from "./prisma";

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function ensureUniqueSlug(
  model: "Brand" | "Product" | "Post",
  desiredSlug: string,
  ignoreId?: string,
): Promise<string> {
  const base = slugify(desiredSlug);
  if (!base) throw new Error("A valid slug is required");

  let candidate = base;
  let suffix = 2;
  while (true) {
    let existing:
      | { id: string }
      | null = null;

    if (model === "Brand") {
      existing = await prisma.brand.findUnique({ where: { slug: candidate }, select: { id: true } });
    } else if (model === "Product") {
      existing = await prisma.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    } else {
      existing = await prisma.post.findUnique({ where: { slug: candidate }, select: { id: true } });
    }

    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

