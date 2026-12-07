import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDots as CalendarDays,
  Confetti,
} from "@phosphor-icons/react/ssr";
import { Reveal } from "@/components/storefront/StorefrontMotion";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";

export const revalidate = 60;

export default async function NewsPage() {
  const posts = await prisma.post.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
  });

  return (
    <main className="flex-1 bg-lavender-mist py-10 md:py-section">
      <div className="max-w-5xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-royal-purple/25 bg-light-surface px-4 py-2 font-label text-label-md text-royal-purple hover:bg-lavender-tint transition-colors duration-state-change"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple">
            Blog and news
          </h1>
        </div>

        {posts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-lavender-eyebrow/30 bg-light-surface p-gutter-xl text-center shadow-sm">
            <Confetti className="h-10 w-10 text-royal-purple" weight="duotone" aria-hidden="true" />
            <h2 className="font-headline text-title-lg text-ink-purple">
              The press is still warming up!
            </h2>
            <p className="max-w-xl font-body text-body-md text-ink-muted">
              Our next scoop is baking. Pop back soon for fresh stories, kitchen
              secrets, and good things from Lagos.
            </p>
          </div>
        ) : (
          <div className="grid gap-gutter-lg md:grid-cols-2">
            {posts.map((post, index) => (
              <Reveal key={post.id} className="h-full" delay={index * 0.06}>
                <article
                  className="rounded-xl bg-light-surface p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    {post.imageUrl && (
                      <Reveal
                        image
                        className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-lavender-soft"
                      >
                        <Image
                          src={post.imageUrl}
                          alt={post.title}
                          width={640}
                          height={400}
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="h-full w-full object-cover"
                        />
                      </Reveal>
                    )}
                    <p className="font-label text-label-sm uppercase text-ink-muted">
                      {post.category}
                    </p>
                    {post.publishedAt && (
                      <p className="inline-flex items-center gap-1.5 font-body text-body-sm text-ink-muted">
                        <CalendarDays className="h-4 w-4" aria-hidden="true" />
                        {formatLagosDate(post.publishedAt)}
                      </p>
                    )}
                    <h2 className="font-headline text-title-lg text-ink-purple">{post.title}</h2>
                    <p className="font-body text-body-md text-ink-muted">{post.excerpt}</p>
                  </div>
                  <div>
                    <Link
                      className="inline-flex items-center gap-2 font-label text-label-lg text-royal-purple underline underline-offset-4 hover:text-light-secondary"
                      href={`/news/${post.slug}`}
                    >
                      Read more
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
