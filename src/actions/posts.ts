import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePosts } from "@/lib/revalidation";
import { ensureUniqueSlug } from "@/lib/slug";

export const postSchema = z.object({
  title: z.string().trim().min(1).max(180),
  slug: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(100),
  imageUrl: z.string().trim().optional().nullable(),
  excerpt: z.string().trim().min(1).max(500),
  body: z.string().trim().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export async function savePost(input: z.infer<typeof postSchema>, id?: string) {
  "use server";
  await requireAdmin();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, errors: parsed.error.flatten().fieldErrors };
  const existing = id ? await prisma.post.findUnique({ where: { id } }) : null;
  if (existing?.status === "PUBLISHED" && existing.slug !== parsed.data.slug) {
    return { ok: false as const, errors: { slug: ["The slug of a published post cannot be changed"] } };
  }
  const slug = await ensureUniqueSlug("Post", parsed.data.slug, id);
  const publishedAt =
    parsed.data.status === "PUBLISHED"
      ? existing?.publishedAt ?? new Date()
      : existing?.publishedAt ?? null;

  if (id) {
    await prisma.post.update({ where: { id }, data: { ...parsed.data, slug, publishedAt } });
  } else {
    await prisma.post.create({ data: { ...parsed.data, slug, publishedAt } });
  }
  revalidatePosts();
  return { ok: true as const };
}

export async function deletePost(id: string) {
  "use server";
  await requireAdmin();
  await prisma.post.delete({ where: { id } });
  revalidatePosts();
  return { ok: true as const };
}
