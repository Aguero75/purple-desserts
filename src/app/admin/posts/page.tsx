import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { savePost, deletePost } from "@/actions/posts";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ActionError } from "@/components/admin/ActionError";
import { ActionNotice } from "@/components/admin/ActionNotice";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string; error?: string }>;
}) {
  await requireAdmin();
  const [{ created, updated, error }, posts] = await Promise.all([
    searchParams,
    prisma.post.findMany({ orderBy: { createdAt: "desc" }, take: 25 }),
  ]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <PageHeader
        title="Posts"
        subtitle="Publish blog stories and press updates to the storefront."
      />

      <ActionError message={error} />
      <ActionNotice
        message={
          created === "1"
            ? "Post created successfully."
            : updated === "1"
              ? "Post updated successfully."
              : undefined
        }
      />

      <form
        action={async (formData: FormData) => {
          "use server";
          const result = await savePost({
            title: String(formData.get("title")),
            slug: String(formData.get("slug")),
            category: String(formData.get("category")),
            imageUrl: String(formData.get("imageUrl") || "") || null,
            excerpt: String(formData.get("excerpt")),
            body: String(formData.get("body")),
            status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
          });
          if (!result.ok) {
            const message = Object.values(result.errors).flat()[0] ?? "Please check the post details.";
            redirect(`/admin/posts?error=${encodeURIComponent(message)}`);
          }
          redirect("/admin/posts?created=1");
        }}
        className="rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest p-gutter-lg shadow-sm grid max-w-3xl gap-gutter-md"
      >
        <h2 className="font-headline text-title-lg text-ink-purple">Create a new post</h2>
        <div className="grid gap-gutter-md sm:grid-cols-2">
          <input
            name="title"
            required
            placeholder="Title"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="slug"
            required
            placeholder="Slug (e.g. new-gummy-launch)"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="category"
            required
            placeholder="Category (e.g. NEW LAUNCH)"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          <input
            name="imageUrl"
            placeholder="Cover image URL (optional)"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </div>
        <textarea
          name="excerpt"
          required
          rows={2}
          placeholder="Short excerpt"
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <textarea
          name="body"
          required
          placeholder="Markdown body"
          rows={8}
          className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
        />
        <div className="flex flex-wrap items-center gap-3">
          <select
            name="status"
            className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-body-md text-ink-purple"
          >
            <option>DRAFT</option>
            <option>PUBLISHED</option>
          </select>
          <button
            className="rounded-full bg-royal-purple px-6 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors"
            type="submit"
          >
            Create post
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-lavender-eyebrow/30 bg-light-surface-container-lowest shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-lavender-eyebrow/30 bg-lavender-mist/60 font-label text-label-sm uppercase text-ink-muted">
              <th className="p-3.5">Title</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lavender-tint font-body text-body-md">
            {posts.map((post) => (
              <tr className="transition-colors hover:bg-lavender-mist/40" key={post.id}>
                <td className="p-3.5 font-label text-label-lg text-ink-purple">{post.title}</td>
                <td className="p-3.5">
                  <span
                    className={`rounded-full px-3 py-1 font-label text-label-sm ${
                      post.status === "PUBLISHED"
                        ? "bg-lavender-tint text-royal-purple"
                        : "bg-neutral-tint text-ink-muted"
                    }`}
                  >
                    {post.status}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/admin/posts/${post.id}`}
                      className="rounded-full border border-royal-purple/30 bg-lavender-mist px-3.5 py-1 font-label text-label-sm text-royal-purple hover:bg-lavender-tint transition-colors"
                    >
                      Edit
                    </Link>
                    <ConfirmDialog
                      action={deletePost}
                      id={post.id}
                      label="Delete"
                      message="Delete this post permanently?"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
