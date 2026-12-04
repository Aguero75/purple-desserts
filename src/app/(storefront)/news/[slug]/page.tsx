import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";
import styles from "./NewsArticle.module.css";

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
    <main className={styles.page}>
      <article className={styles.container}>
        <div className={styles.topBar}>
          <Link href="/news" className={styles.backLink}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to stories</span>
          </Link>
          <div className={styles.journalMark}>
            <Image src="/assets/purple_logo.jpeg" alt="" width={84} height={84} />
            <span>Purple Desserts Journal</span>
          </div>
        </div>

        <header className={styles.articleHeader}>
          <div className={styles.headerMain}>
            <p className={styles.kicker}>Stories, ideas & good things from Lagos</p>
            <div className={styles.metaLine}>
              <span className={styles.category}>{category}</span>
              {dateLabel && <time>{dateLabel}</time>}
            </div>
            <h1 className={styles.title}>{title}</h1>
          </div>
          {excerpt && <p className={styles.dek}>{excerpt}</p>}
        </header>

        <figure className={styles.heroMedia}>
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className={styles.heroImage}
            />
          ) : (
            <div className={styles.fallbackMedia} aria-hidden="true">
              <span className={styles.fallbackLabel}>Purple Desserts<br />Stories from Lagos</span>
              <span className={styles.fallbackMonogram}>PD</span>
            </div>
          )}
        </figure>

        <div className={styles.storyLayout}>
          <aside className={styles.storyAside}>
            <p className={styles.asideEyebrow}>The journal</p>
            <p className={styles.asideText}>Fresh stories from our brands, kitchen, and community.</p>
            <Link href="/news" className={styles.asideLink}>
              Explore all stories <ArrowLeft className="h-4 w-4 rotate-180" aria-hidden="true" />
            </Link>
          </aside>

          <div className={styles.articleBody}>
          <ReactMarkdown
            components={{
              a: ({ ...props }) => <a {...props} rel="noopener noreferrer" />,
            }}
          >
            {body}
          </ReactMarkdown>
          </div>
        </div>

        <footer className={styles.bottomCta}>
          <div>
            <h2>More good things to read</h2>
            <p>Catch up on the latest from Purple Desserts and our brands.</p>
          </div>
          <Link href="/news" className={styles.ctaLink}>
            Browse all stories <ArrowLeft className="h-4 w-4 rotate-180" aria-hidden="true" />
          </Link>
        </footer>
      </article>
    </main>
  );
}
