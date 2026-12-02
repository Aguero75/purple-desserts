import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";

export const revalidate = 60;

export default async function NewsPage() {
  const posts = await prisma.post.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
  });
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-4xl font-bold">News</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.id} className="rounded-xl border p-6">
            <p className="text-sm">{post.publishedAt ? formatLagosDate(post.publishedAt) : ""}</p>
            <h2 className="mt-2 text-2xl font-bold">{post.title}</h2>
            <p className="mt-3">{post.excerpt}</p>
            <Link className="mt-4 inline-block underline" href={`/news/${post.slug}`}>Read more</Link>
          </article>
        ))}
      </div>
    </main>
  );
}
