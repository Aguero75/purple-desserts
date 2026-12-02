import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { savePost, deletePost } from "@/actions/posts";
import { PageHeader } from "@/components/admin/PageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export const dynamic = "force-dynamic";

export default async function PostsPage() {
  await requireAdmin();
  const posts = await prisma.post.findMany({ orderBy: { createdAt: "desc" }, take: 25 });
  return (
    <div>
      <PageHeader title="Posts" />
      <form action={async (formData: FormData) => {
        "use server";
        await savePost({
          title: String(formData.get("title")),
          slug: String(formData.get("slug")),
          category: String(formData.get("category")),
          imageUrl: String(formData.get("imageUrl") || "") || null,
          excerpt: String(formData.get("excerpt")),
          body: String(formData.get("body")),
          status: formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
        });
      }} className="mb-8 grid max-w-3xl gap-3">
        <input name="title" required placeholder="Title" className="rounded border p-2" />
        <input name="slug" required placeholder="Slug" className="rounded border p-2" />
        <input name="category" required placeholder="Category" className="rounded border p-2" />
        <input name="imageUrl" placeholder="Image URL" className="rounded border p-2" />
        <textarea name="excerpt" required placeholder="Excerpt" className="rounded border p-2" />
        <textarea name="body" required placeholder="Markdown body" rows={10} className="rounded border p-2" />
        <select name="status" className="rounded border p-2"><option>DRAFT</option><option>PUBLISHED</option></select>
        <button className="rounded bg-purple-700 px-4 py-2 text-white" type="submit">Create post</button>
      </form>
      <div className="overflow-x-auto rounded border">
        <table className="w-full"><tbody>{posts.map((post) => (
          <tr className="border-b" key={post.id}><td className="p-3">{post.title}</td><td>{post.status}</td><td><ConfirmDialog action={deletePost} id={post.id} label="Delete" message="Delete this post permanently?" /></td></tr>
        ))}</tbody></table>
      </div>
    </div>
  );
}
