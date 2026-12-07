import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { savePost } from "@/actions/posts";
import { PageHeader } from "@/components/admin/PageHeader";
import { ActionError } from "@/components/admin/ActionError";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) notFound();

  async function save(formData: FormData) {
    "use server";
    const result = await savePost(
      {
        title: String(formData.get("title")),
        slug: String(formData.get("slug")),
        category: String(formData.get("category")),
        imageUrl: String(formData.get("imageUrl") || "") || null,
        excerpt: String(formData.get("excerpt")),
        body: String(formData.get("body")),
        status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
      },
      id,
    );
    if (result.ok) redirect("/admin/posts?updated=1");
    const message = Object.values(result.errors).flat()[0] ?? "Please check the post details.";
    redirect(`/admin/posts/${id}?error=${encodeURIComponent(message)}`);
  }

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <div>
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-light-surface px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to posts</span>
        </Link>
      </div>

      <PageHeader title={`Edit post: ${post.title}`} />

      <form
        action={save}
        className="grid gap-gutter-md rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm"
      >
        <ActionError message={error} />
        <div className="grid gap-gutter-md sm:grid-cols-2">
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Title
            <input
              name="title"
              required
              defaultValue={post.title}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Slug
            <input
              name="slug"
              required
              defaultValue={post.slug}
              readOnly={post.status === "PUBLISHED"}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple read-only:bg-neutral-tint read-only:text-ink-muted"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Category
            <input
              name="category"
              required
              defaultValue={post.category}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
            Cover image URL (optional)
            <input
              name="imageUrl"
              defaultValue={post.imageUrl ?? ""}
              className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Excerpt
          <textarea
            name="excerpt"
            required
            rows={2}
            defaultValue={post.excerpt}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>

        <label className="flex flex-col gap-1 font-label text-label-md text-ink-purple">
          Markdown body
          <textarea
            name="body"
            required
            rows={10}
            defaultValue={post.body}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <select
            name="status"
            defaultValue={post.status}
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          >
            <option value="DRAFT">DRAFT</option>
            <option value="PUBLISHED">PUBLISHED</option>
          </select>
          <button
            className="rounded-full bg-royal-purple px-6 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors"
            type="submit"
          >
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
