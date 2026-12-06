import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Lightbulb,
  MapPin,
  Package,
  Tags,
  TrendingUp,
} from "lucide-react";
import {
  getBestSellers,
  getVisibleBrands,
  getVisibleProducts,
} from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { formatLagosDate } from "@/lib/time";
import { BestSellers } from "@/components/storefront/BestSellers";
import { Carousel } from "@/components/storefront/Carousel";
import { WholesaleForm } from "@/components/storefront/WholesaleForm";
import styles from "./HomePage.module.css";

export const revalidate = 60;

const FALLBACK_BEST_SELLERS = [
  {
    id: "fallback-1",
    slug: "grumpy-bears",
    name: "Grumpy Bears",
    brandName: "DR. JIGGLES GUMMIES",
    brandSlug: "dr-jiggles",
    image: null,
    effectivePrice: 350000,
    outOfStock: false,
    defaultVariantId: null,
  },
  {
    id: "fallback-2",
    slug: "sweet-and-sour-love",
    name: "Sweet and Sour Love",
    brandName: "DR. JIGGLES GUMMIES",
    brandSlug: "dr-jiggles",
    image: null,
    effectivePrice: 350000,
    outOfStock: false,
    defaultVariantId: null,
  },
  {
    id: "fallback-3",
    slug: "peach-rings",
    name: "Peach Rings",
    brandName: "DR. JIGGLES GUMMIES",
    brandSlug: "dr-jiggles",
    image: null,
    effectivePrice: 350000,
    outOfStock: false,
    defaultVariantId: null,
  },
  {
    id: "fallback-4",
    slug: "nut-clusters",
    name: "Nut Clusters",
    brandName: "VIBES",
    brandSlug: "vibes",
    image: null,
    effectivePrice: 500000,
    outOfStock: false,
    defaultVariantId: null,
  },
];

const FALLBACK_POSTS = [
  {
    id: "post-fallback-1",
    slug: "new-launch-dr-jiggles",
    category: "NEW LAUNCH",
    title: "Meet Dr. Jiggles Gummies: Wiggly, Chewy & Made in Lagos",
    date: "Demo Preview",
    bgClass: "bg-lavender-soft",
    imageUrl: null as string | null,
  },
  {
    id: "post-fallback-2",
    slug: "behind-the-scenes-lagos-kitchen",
    category: "BEHIND THE SCENES",
    title: "Inside Our Lagos Kitchen: How We Craft VIBES Snack Bars",
    date: "Demo Preview",
    bgClass: "bg-pink-soft",
    imageUrl: null as string | null,
  },
  {
    id: "post-fallback-3",
    slug: "purple-desserts-in-the-press",
    category: "IN THE PRESS",
    title: "Purple Desserts Limited Expands Wholesale Stockists Across Lagos",
    date: "Demo Preview",
    bgClass: "bg-sky-soft",
    imageUrl: null as string | null,
  },
];

const POST_BGS = ["bg-lavender-soft", "bg-pink-soft", "bg-sky-soft"];

export default async function HomePage() {
  const [brands, bestSellers, visibleProducts, posts] = await Promise.all([
    getVisibleBrands(),
    getBestSellers(),
    getVisibleProducts(),
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    }),
  ]);

  const initialProductSource =
    bestSellers.length > 0 ? bestSellers : visibleProducts.slice(0, 4);

  const bestSellerItems =
    initialProductSource.length > 0
      ? initialProductSource.map((product) => ({
          id: product.id,
          slug: product.slug,
          name: product.name,
          brandName: product.brand.name,
          brandSlug: product.brand.slug,
          image: product.images[0] ?? null,
          effectivePrice: product.variants.length
            ? Math.min(...product.variants.map((v) => v.salePrice ?? v.price))
            : (product.salePrice ?? product.price),
          outOfStock:
            !product.inStock ||
            (product.variants.length > 0 &&
              product.variants.every((v) => !v.inStock)),
          defaultVariantId:
            product.variants.length > 0
              ? (product.variants.find((v) => v.inStock)?.id ??
                product.variants[0].id)
              : null,
        }))
      : FALLBACK_BEST_SELLERS;

  const newsItems =
    posts.length > 0
      ? posts.map((post, idx) => ({
          id: post.id,
          slug: post.slug,
          category: post.category,
          title: post.title,
          date: post.publishedAt ? formatLagosDate(post.publishedAt) : "",
          bgClass: POST_BGS[idx % POST_BGS.length],
          imageUrl: post.imageUrl,
        }))
      : FALLBACK_POSTS;

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-royal-purple to-royal-purple-bright text-light-on-primary overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin pt-8 pb-16 sm:pt-10 sm:pb-24 md:pt-14 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm uppercase text-lavender-eyebrow">
              PURPLE DESSERTS LIMITED
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-primary text-balance">
              Sweet things, made in Lagos.
            </h1>
            <p className="font-body text-body-lg text-lavender-light max-w-lg text-pretty">
              Purple Desserts Limited is the home of Dr. Jiggles Gummies and
              VIBES snack bars. Playful treats and good-mood snacks, made by
              Lagos for Lagos.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-md pt-gutter-xs">
              <a
                href="#brands"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-6 py-3 font-label text-label-lg transition-transform duration-state-change ease-state-change hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary"
              >
                Explore our brands
              </a>
              <a
                href="#wholesale"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-lavender-light/70 text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-on-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bubblegum-pink"
              >
                Become a stockist
              </a>
            </div>
          </div>

          {/* Featured products */}
          <div className="lg:col-span-6 flex items-center justify-center py-4">
            <div className={`${styles.productPair} flex items-center justify-center gap-3 sm:gap-6`}>
              <Image
                src="/assets/friedeggsweet.png"
                alt="Dr. Jiggles Fried Eggs gummies"
                width={454}
                height={600}
                priority
                className={`${styles.productImage} ${styles.productLeft} h-52 w-36 object-contain sm:h-72 sm:w-52`}
              />
              <Image
                src="/assets/vibes_pouch_purple_honey.png"
                alt="VIBES purple honey nut clusters"
                width={790}
                height={1250}
                priority
                className={`${styles.productImage} ${styles.productRight} h-52 w-36 object-contain sm:h-72 sm:w-52`}
              />
            </div>
          </div>
        </div>

        {/* Curved Convex Bottom Edge */}
        <div className="w-full overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 72"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-10 md:h-16 block"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 0C360 72 1080 72 1440 0V72H0V0Z"
              className="fill-light-surface"
            />
          </svg>
        </div>
      </section>

      {/* Section 1: Our Brands */}
      <section
        id="brands"
        className="bg-light-surface py-12 md:py-section"
        aria-labelledby="brands-heading"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-ink-muted">
              OUR BRANDS
            </span>
            <h2
              id="brands-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple text-balance"
            >
              Every product deserves a brand of its own
            </h2>
            <p className="font-body text-body-md text-ink-muted text-pretty">
              Each Purple Desserts brand has its own personality, its own story
              and its own world. Step inside, and watch the family grow into
              more categories.
            </p>
          </div>

          <Carousel
            label="Our brands"
            showControlsAfter={2}
            slideClassName="w-full md:basis-[calc(50%-0.75rem)]"
          >
            {brands.length > 0
              ? brands.map((brand, idx) => {
                  const isFirst = idx % 2 === 0;
                  const cardBg = isFirst ? "bg-lavender-tint" : "bg-peach-tint";
                  const boxBg = isFirst
                    ? "bg-lavender-box border-royal-purple/40"
                    : "bg-peach-box border-ink-muted/40";
                  const image = brand.cardImageUrl || brand.heroUrl;

                  return (
                    <article
                      key={brand.id}
                      className={`h-full ${cardBg} rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md`}
                    >
                      <div className="flex flex-col gap-gutter-md">
                        {image ? (
                          <div className="h-52 w-full rounded-lg overflow-hidden">
                            <Image
                              src={image}
                              alt={brand.name}
                              width={800}
                              height={450}
                              sizes="(max-width: 768px) 100vw, 50vw"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div
                            className={`h-52 w-full rounded-lg ${boxBg} border border-dashed flex items-center justify-center p-4 text-center`}
                          >
                            <span className="font-body text-body-sm text-ink-purple">
                              [{brand.name} logo and art]
                            </span>
                          </div>
                        )}
                        <div className="flex flex-col gap-gutter-xs">
                          <h3 className="font-headline text-title-lg text-ink-purple">
                            {brand.name}
                          </h3>
                          <p className="font-body text-body-md text-ink-muted text-pretty">
                            {brand.tagline}
                          </p>
                        </div>
                      </div>
                      <footer>
                        <Link
                          href={`/brands/${brand.slug}`}
                          className="inline-flex items-center gap-2 font-label text-label-lg text-royal-purple underline underline-offset-4 hover:text-light-secondary"
                        >
                          Enter the world of {brand.name}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </footer>
                    </article>
                  );
                })
              : [
                  <article
                    key="fallback-dr-jiggles"
                    className="h-full bg-lavender-tint rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <div className="h-52 w-full rounded-lg bg-lavender-box border border-dashed border-royal-purple/40 flex items-center justify-center p-4 text-center">
                        <span className="font-body text-body-sm text-ink-purple">
                          [Dr. Jiggles logo and character art]
                        </span>
                      </div>
                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-headline text-title-lg text-ink-purple">
                          Dr. Jiggles Gummies
                        </h3>
                        <p className="font-body text-body-md text-ink-muted text-pretty">
                          Gummies with a cast of characters. Wiggly, chewy and a
                          little cheeky, set in everyday Lagos life.
                        </p>
                      </div>
                    </div>
                    <footer>
                      <a href="#best-sellers" className="inline-flex items-center gap-2 font-label text-label-lg text-royal-purple underline underline-offset-4 hover:text-light-secondary">
                        Enter the world of Dr. Jiggles
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </footer>
                  </article>,

                  <article
                    key="fallback-vibes"
                    className="h-full bg-peach-tint rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <div className="h-52 w-full rounded-lg bg-peach-box border border-dashed border-ink-muted/40 flex items-center justify-center p-4 text-center">
                        <span className="font-body text-body-sm text-ink-purple">
                          [VIBES logo and bar photo]
                        </span>
                      </div>
                      <div className="flex flex-col gap-gutter-xs">
                        <h3 className="font-headline text-title-lg text-ink-purple">
                          VIBES
                        </h3>
                        <p className="font-body text-body-md text-ink-muted text-pretty">
                          Snack bars made for good-mood moments, with honey and
                          chocolate-coated nut clusters.
                        </p>
                      </div>
                    </div>
                    <footer>
                      <a href="#best-sellers" className="inline-flex items-center gap-2 font-label text-label-lg text-royal-purple underline underline-offset-4 hover:text-light-secondary">
                        Enter the world of VIBES
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </footer>
                  </article>,
                ]}
          </Carousel>
        </div>
      </section>

      {/* Section 2: Best Sellers */}
      <section
        id="best-sellers"
        className="bg-lavender-mist py-12 md:py-section"
        aria-labelledby="best-heading"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="text-center flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-ink-muted">
              CUSTOMER FAVOURITES
            </span>
            <h2
              id="best-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple"
            >
              Best sellers
            </h2>
          </div>

          <BestSellers initialItems={bestSellerItems} />
        </div>
      </section>

      {/* Section 3: Our Profile, Key Facts & What We Do */}
      <section id="profile" className="bg-warm-cream py-12 md:py-section">
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-xl">
          {/* Our Profile */}
          <div className="text-center max-w-3xl mx-auto flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-ink-muted">
              OUR PROFILE
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple text-balance">
              The next great global food brands can come from Nigeria.
            </h2>
            <p className="font-body text-body-md text-ink-muted text-pretty">
              Purple Desserts Limited is a food innovation company. We turn bold
              ideas into products, and products into brands, with Nigerian
              flavour, humour and ambition at the centre. We are building the
              company that proves it.
            </p>
          </div>

          {/* Key Facts */}
          <div className="flex flex-col gap-gutter-md">
            <h3 className="font-headline text-title-lg text-ink-purple text-center">
              Key facts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <div className="h-full bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col items-center text-center gap-gutter-xs">
                <MapPin className="h-6 w-6 text-royal-purple" aria-hidden="true" />
                <span className="font-headline text-headline-lg-mobile text-light-tertiary">
                  Lagos
                </span>
                <p className="font-body text-body-sm text-ink-muted text-balance">
                  Where every Purple Desserts brand begins.
                </p>
              </div>
              <div className="h-full bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col items-center text-center gap-gutter-xs">
                <Package className="h-6 w-6 text-royal-purple" aria-hidden="true" />
                <span className="font-headline text-headline-lg-mobile text-light-tertiary">
                  2 brands
                </span>
                <p className="font-body text-body-sm text-ink-muted text-balance">
                  Dr. Jiggles Gummies and VIBES are on the market today.
                </p>
              </div>
              <div className="h-full bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm flex flex-col items-center text-center gap-gutter-xs">
                <CalendarDays className="h-6 w-6 text-royal-purple" aria-hidden="true" />
                <span className="font-headline text-headline-lg-mobile text-light-tertiary tabular-nums">
                  2025
                </span>
                <p className="font-body text-body-sm text-ink-muted text-balance">
                  The year we launched, with more categories in development.
                </p>
              </div>
            </div>
          </div>

          {/* What We Do */}
          <div className="flex flex-col gap-gutter-lg pt-gutter-md">
            <div className="text-center flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-ink-muted">
                WHAT WE DO
              </span>
              <h3 className="font-headline text-headline-md text-ink-purple">
                Create. Build. Grow.
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <div className="h-full bg-lavender-tint rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                <h4 className="flex items-center gap-2 font-headline text-title-lg text-ink-purple">
                  <Lightbulb className="h-5 w-5 text-royal-purple" aria-hidden="true" />
                  Create
                </h4>
                <p className="font-body text-body-sm text-ink-muted text-pretty">
                  We turn bold ideas into products people crave, from the first
                  recipe to the final pack.
                </p>
              </div>
              <div className="h-full bg-lavender-tint rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                <h4 className="flex items-center gap-2 font-headline text-title-lg text-ink-purple">
                  <Tags className="h-5 w-5 text-royal-purple" aria-hidden="true" />
                  Build
                </h4>
                <p className="font-body text-body-sm text-ink-muted text-pretty">
                  We give every product a brand with a personality, a story and
                  a loyal following.
                </p>
              </div>
              <div className="h-full bg-lavender-tint rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                <h4 className="flex items-center gap-2 font-headline text-title-lg text-ink-purple">
                  <TrendingUp className="h-5 w-5 text-royal-purple" aria-hidden="true" />
                  Grow
                </h4>
                <p className="font-body text-body-sm text-ink-muted text-pretty">
                  We take brands from Lagos shelves toward markets around the
                  world.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: About Us */}
      <section id="about" className="bg-warm-cream pb-12 md:pb-section pt-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-gutter-xl items-center">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-lavender-box border border-dashed border-royal-purple/30">
            <Image
              src="/assets/gang.png"
              alt="The Purple Desserts gang"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain object-center"
            />
          </div>

          <div className="flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm uppercase text-ink-muted">
              ABOUT US
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple text-balance">
              A confectionery company with a big sweet tooth for ideas
            </h2>
            <p className="font-body text-body-md text-ink-muted text-pretty">
              Purple Desserts Limited was founded in Lagos to build
              confectionery and snack brands that feel fun, familiar and proudly
              Nigerian.
            </p>
            <p className="font-body text-body-md text-ink-muted text-pretty">
              [ADD YOUR STORY: why you started, what you stand for, and where
              you are headed.]
            </p>
            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              <span className="rounded-full bg-lavender-tint text-royal-purple px-4 py-1.5 font-label text-label-sm">
                Made for Lagos
              </span>
              <span className="rounded-full bg-lavender-tint text-royal-purple px-4 py-1.5 font-label text-label-sm">
                Playful by design
              </span>
              <span className="rounded-full bg-lavender-tint text-royal-purple px-4 py-1.5 font-label text-label-sm">
                Built to grow
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Wholesale & Distributors */}
      <section
        id="wholesale"
        className="bg-royal-purple text-light-on-primary py-12 md:py-section"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-gutter-xl items-center">
          <div className="flex flex-col gap-gutter-md">
            <span className="font-label text-label-sm uppercase text-lavender-eyebrow">
              WHOLESALE AND DISTRIBUTORS
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-primary text-balance">
              Stock Purple Desserts brands
            </h2>
            <p className="font-body text-body-md text-lavender-light max-w-md text-pretty">
              Tell us about your store or distribution network and we will send
              our wholesale price list and minimum order details.
            </p>
            <ul className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <li className="flex items-center gap-gutter-sm">
                <Check className="h-4 w-4 shrink-0 text-bubblegum-pink" aria-hidden="true" />
                <span className="font-body text-body-md text-lavender-light">
                  Tiered wholesale pricing
                </span>
              </li>
              <li className="flex items-center gap-gutter-sm">
                <Check className="h-4 w-4 shrink-0 text-bubblegum-pink" aria-hidden="true" />
                <span className="font-body text-body-md text-lavender-light">
                  Display-ready packs for counters and shelves
                </span>
              </li>
              <li className="flex items-center gap-gutter-sm">
                <Check className="h-4 w-4 shrink-0 text-bubblegum-pink" aria-hidden="true" />
                <span className="font-body text-body-md text-lavender-light">
                  Support for retailers and distributors
                </span>
              </li>
            </ul>
          </div>

          <WholesaleForm />
        </div>
      </section>

      {/* Section 6: Testimonials */}
      <section
        id="testimonials"
        className="bg-light-surface py-12 md:py-section"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-ink-muted">
              WHAT PEOPLE SAY
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple text-balance">
              Loved by snackers and stockists across Lagos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <blockquote className="h-full bg-lavender-mist border border-lavender-eyebrow/30 rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span
                    className="font-display text-headline-lg text-royal-purple-bright leading-none"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <span
                    className="font-label text-label-sm text-bubblegum-pink tracking-widest"
                    aria-label="5 out of 5 stars"
                  >
                    ★★★★★
                  </span>
                </div>
                <p className="font-body text-body-md text-ink-purple text-pretty">
                  Dr. Jiggles Grumpy Bears fly off our checkout counter every
                  weekend. Customers keep coming back asking for the sour ones
                  by name.
                </p>
              </div>
              <footer className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-lavender-eyebrow/25">
                <span
                  className="w-9 h-9 rounded-full bg-bubblegum-pink text-on-bubblegum-pink font-headline text-label-md flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  TA
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-ink-purple">
                    Tunde Adebayo
                  </span>
                  <span className="font-body text-body-sm text-ink-muted">
                    Buyer, Lekki Mart
                  </span>
                </div>
              </footer>
            </blockquote>

            <blockquote className="h-full bg-warm-cream border border-peach-box rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span
                    className="font-display text-headline-lg text-royal-purple-bright leading-none"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <span
                    className="font-label text-label-sm text-bubblegum-pink tracking-widest"
                    aria-label="5 out of 5 stars"
                  >
                    ★★★★★
                  </span>
                </div>
                <p className="font-body text-body-md text-ink-purple text-pretty">
                  VIBES Nut Clusters are my go-to desk snack in Lagos traffic.
                  Crunchy, not overly sweet, and the packaging feels genuinely
                  world-class.
                </p>
              </div>
              <footer className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-peach-box/80">
                <span
                  className="w-9 h-9 rounded-full bg-royal-purple text-light-on-primary font-headline text-label-md flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  CO
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-ink-purple">
                    Chidinma Okafor
                  </span>
                  <span className="font-body text-body-sm text-ink-muted">
                    Customer, Victoria Island
                  </span>
                </div>
              </footer>
            </blockquote>

            <blockquote className="h-full bg-lavender-mist border border-lavender-eyebrow/30 rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span
                    className="font-display text-headline-lg text-royal-purple-bright leading-none"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <span
                    className="font-label text-label-sm text-bubblegum-pink tracking-widest"
                    aria-label="5 out of 5 stars"
                  >
                    ★★★★★
                  </span>
                </div>
                <p className="font-body text-body-md text-ink-purple text-pretty">
                  Purple Desserts delivers display-ready cartons on time and the
                  wholesale margins work really well for our retail partners
                  across the mainland.
                </p>
              </div>
              <footer className="flex items-center gap-gutter-sm pt-gutter-xs border-t border-lavender-eyebrow/25">
                <span
                  className="w-9 h-9 rounded-full bg-lavender-box text-ink-purple font-headline text-label-md flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  FB
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-lg text-ink-purple">
                    Femi Balogun
                  </span>
                  <span className="font-body text-body-sm text-ink-muted">
                    Distributor, Ikeja &amp; Mainland
                  </span>
                </div>
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Section 7: Blog and News */}
      <section
        id="news"
        className="bg-lavender-mist py-12 md:py-section"
        aria-labelledby="posts-heading"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="text-center flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-ink-muted">
              LATEST POSTS
            </span>
            <h2
              id="posts-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-ink-purple"
            >
              Blog and news
            </h2>
          </div>

          <Carousel
            label="Blog and news"
            showControlsAfter={3}
            slideClassName="w-full md:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333333%-1rem)]"
          >
            {newsItems.map((post) => (
              <Link
                key={post.id}
                href={post.slug ? `/news/${post.slug}` : "#news"}
                className="group flex flex-col gap-gutter-sm rounded-lg transition-transform duration-state-change ease-state-change hover:-translate-y-0.5"
              >
                {post.imageUrl ? (
                  <div className="aspect-[16/10] w-full rounded-lg overflow-hidden">
                    <Image
                      src={post.imageUrl}
                      alt={post.title}
                      width={640}
                      height={400}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`aspect-[16/10] w-full rounded-lg ${post.bgClass} border border-dashed border-lavender-eyebrow flex items-center justify-center p-4`}
                  >
                    <span className="font-body text-body-sm text-ink-muted">
                      [Post image]
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase text-ink-muted">
                    {post.category}
                  </span>
                  <h3 className="flex items-start justify-between gap-3 font-title text-title-md text-ink-purple group-hover:text-light-secondary">
                    <span>{post.title}</span>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  </h3>
                  <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-ink-muted">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    {post.date}
                  </span>
                </div>
              </Link>
            ))}
          </Carousel>
        </div>
      </section>
    </main>
  );
}
