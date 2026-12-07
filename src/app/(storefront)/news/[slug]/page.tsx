import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/ssr";
import ReactMarkdown from "react-markdown";
import { Reveal } from "@/components/storefront/StorefrontMotion";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";
import styles from "./NewsArticle.module.css";

export const revalidate = 60;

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
  return {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.post.findFirst({ where: { slug, status: "PUBLISHED" } });

  if (!post) notFound();

  const { title, category, excerpt, body, imageUrl } = post;
  const dateLabel = post.publishedAt ? formatLagosDate(post.publishedAt) : "";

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

        <Reveal image>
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
        </Reveal>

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
