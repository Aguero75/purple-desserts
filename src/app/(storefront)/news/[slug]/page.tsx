import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await prisma.post.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } })).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findFirst({ where: { slug, status: "PUBLISHED" } });
  return post ? { title: `${post.title} | Purple Desserts`, description: post.excerpt, openGraph: { title: post.title, description: post.excerpt, images: post.imageUrl ? [post.imageUrl] : [] } } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!post) notFound();
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm">{post.publishedAt ? formatLagosDate(post.publishedAt) : ""} · {post.category}</p>
      <h1 className="mt-3 text-4xl font-bold">{post.title}</h1>
      <div className="mt-8 prose max-w-none">
        <ReactMarkdown components={{ a: ({ ...props }) => <a {...props} rel="noopener noreferrer" /> }}>{post.body}</ReactMarkdown>
      </div>
    </main>
  );
}
