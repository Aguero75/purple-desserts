import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";

export const revalidate = 60;

const DEMO_POSTS: Record<
  string,
  {
    slug: string;
    category: string;
    title: string;
    date: string;
    excerpt: string;
    body: string;
  }
> = {
  "new-launch-dr-jiggles": {
    slug: "new-launch-dr-jiggles",
    category: "NEW LAUNCH",
    title: "Meet Dr. Jiggles Gummies: Wiggly, Chewy & Made in Lagos",
    date: "Demo Preview",
    excerpt:
      "Our flagship gummy line brings playful characters and bold fruit flavours to shelves across Lagos.",
    body: `This is a **demo preview** of an individual news article. Once you publish posts from the **Admin Dashboard (\`/admin/posts\`)**, your real articles will automatically replace these demo cards on the homepage.\n\n### What's inside\n- Grumpy Bears with a tangy sour kick\n- Sweet & Sour Love hearts\n- Juicy Peach Rings crafted for sharing`,
  },
  "behind-the-scenes-lagos-kitchen": {
    slug: "behind-the-scenes-lagos-kitchen",
    category: "BEHIND THE SCENES",
    title: "Inside Our Lagos Kitchen: How We Craft VIBES Snack Bars",
    date: "Demo Preview",
    excerpt:
      "A closer look at how we roast, coat, and pack honey-and-chocolate nut clusters for good-mood moments.",
    body: `This is a **demo preview** of an individual news article. Once you publish posts from the **Admin Dashboard (\`/admin/posts\`)**, your real articles will automatically replace these demo cards on the homepage.\n\nFrom sourcing ingredients to testing crunch and flavour balance, every VIBES batch is built in Lagos with global standards in mind.`,
  },
  "purple-desserts-in-the-press": {
    slug: "purple-desserts-in-the-press",
    category: "IN THE PRESS",
    title: "Purple Desserts Limited Expands Wholesale Stockists Across Lagos",
    date: "Demo Preview",
    excerpt:
      "Supermarkets, pharmacies, and convenience stores across the Island and Mainland are now stocking our brands.",
    body: `This is a **demo preview** of an individual news article. Once you publish posts from the **Admin Dashboard (\`/admin/posts\`)**, your real articles will automatically replace these demo cards on the homepage.\n\nInterested in becoming a stockist? Head back to the homepage and fill out the **Wholesale** enquiry form.`,
  },
};

export async function generateStaticParams() {
  return (
    await prisma.post.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } })
  ).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (post) {
    return {
      title: `${post.title} | Purple Desserts`,
      description: post.excerpt,
      openGraph: {
        title: post.title,
        description: post.excerpt,
        images: post.imageUrl ? [post.imageUrl] : [],
      },
    };
  }
  const demo = DEMO_POSTS[slug];
  return demo ? { title: `${demo.title} | Purple Desserts`, description: demo.excerpt } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({ where: { slug, status: "PUBLISHED" } });
  const demo = !post ? DEMO_POSTS[slug] : null;

  if (!post && !demo) notFound();

  const title = post ? post.title : demo!.title;
  const category = post ? post.category : demo!.category;
  const dateLabel = post
    ? post.publishedAt
      ? formatLagosDate(post.publishedAt)
      : ""
    : demo!.date;
  const excerpt = post ? post.excerpt : demo!.excerpt;
  const body = post ? post.body : demo!.body;
  const imageUrl = post ? post.imageUrl : null;

  return (
    <main className="flex-1 bg-light-surface py-10 md:py-section">
      <article className="max-w-3xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-lavender-mist px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <Link
            href="/news"
            className="font-label text-label-md text-royal-purple underline underline-offset-4 hover:text-light-secondary"
          >
            All news
          </Link>
        </div>

        <header className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm font-label text-label-sm uppercase text-ink-muted">
            <span className="rounded-full bg-lavender-tint text-royal-purple px-3 py-1">
              {category}
            </span>
            {dateLabel && <span>· {dateLabel}</span>}
          </div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple text-balance">
            {title}
          </h1>
          {excerpt && (
            <p className="font-body text-body-lg text-ink-muted text-pretty">{excerpt}</p>
          )}
        </header>

        {imageUrl && (
          <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-lavender-soft">
            <Image
              src={imageUrl}
              alt={title}
              width={1200}
              height={675}
              sizes="(max-width: 768px) 100vw, 768px"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="prose max-w-none font-body text-body-md text-ink-purple prose-headings:font-headline prose-headings:text-ink-purple prose-a:text-royal-purple">
          <ReactMarkdown
            components={{
              a: ({ ...props }) => <a {...props} rel="noopener noreferrer" />,
            }}
          >
            {body}
          </ReactMarkdown>
        </div>

        <footer className="pt-gutter-lg border-t border-light-outline-variant/40">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-royal-purple px-5 py-2.5 font-label text-label-lg text-light-on-primary hover:bg-royal-purple-bright transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </footer>
      </article>
    </main>
  );
}
