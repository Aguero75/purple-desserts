import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowSquareOut as ExternalLink,
  Envelope as Mail,
  Globe as Globe2,
  Phone,
} from "@phosphor-icons/react/ssr";
import { DrJigglesMerchSection } from "@/components/storefront/DrJigglesMerchSection";
import { DrJigglesNavigation } from "@/components/storefront/DrJigglesNavigation";
import { Reveal } from "@/components/storefront/StorefrontMotion";
import type { MerchDTO } from "@/lib/catalog";
import styles from "./DrJigglesBrandPage.module.css";

type BrandProductLink = {
  name: string;
  slug: string;
};

const moods = [
  {
    name: "Smug",
    line: "Saw it coming.",
    image: "/assets/purple.png",
    cardClass: styles.smugCard,
  },
  {
    name: "Overjoyed",
    line: "Won the whole day.",
    image: "/assets/green.png",
    cardClass: styles.overjoyedCard,
  },
  {
    name: "Heartbroken",
    line: "Someone ate the last one.",
    image: "/assets/pink.png",
    cardClass: styles.heartbrokenCard,
  },
  {
    name: "Shhh",
    line: "Keep it between us.",
    image: "/assets/yellow.png",
    cardClass: styles.shhhCard,
  },
  {
    name: "Grumpy",
    line: "Not today. Maybe tomorrow.",
    image: "/assets/orange.png",
    cardClass: styles.grumpyCard,
  },
  {
    name: "Furious",
    line: "Who touched my gummies?",
    image: "/assets/red.png",
    cardClass: styles.furiousCard,
  },
  {
    name: "Calm",
    line: "Everything is fine.",
    image: "/assets/blue.png",
    cardClass: styles.calmCard,
  },
];

const gummyTypes = [
  "Grumpy Bears",
  "Fried Eggs",
  "Sweet & Sour Love",
  "Peach Rings",
  "Wiggly Worms",
  "Dolphins",
];

const packs = [
  {
    name: "Mini 20g",
    prices: [
      ["Retail", "₦200"],
      ["Wholesale", "₦150"],
      ["Per carton", "36 packs"],
    ],
  },
  {
    name: "Share Pack 150g",
    prices: [
      ["Retail", "₦3,000"],
      ["Wholesale", "₦2,500"],
    ],
  },
];

function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function MoodArtwork({ mood }: { mood: (typeof moods)[number] }) {
  if (mood.image) {
    return (
      <Image
        src={mood.image}
        alt={`${mood.name} plush character`}
        width={600}
        height={600}
        className={styles.moodImage}
      />
    );
  }

  return (
    <div
      className={`${styles.moodFace} ${styles[`face${mood.name}`]}`}
      aria-hidden="true"
    >
      <span className={styles.faceEye} />
      <span className={styles.faceEye} />
      <span className={styles.faceMouth} />
    </div>
  );
}

export function DrJigglesBrandPage({
  products,
  merchItems,
  phone,
  email,
}: {
  products: BrandProductLink[];
  merchItems: MerchDTO[];
  phone: string;
  email: string;
}) {
  const productByName = new Map(
    products.map((product) => [normalizeName(product.name), product]),
  );
  const phoneLink = phone.replace(/[^\d+]/g, "");

  return (
    <div className={styles.brandPage}>
      <DrJigglesNavigation />

      <main id="top">
        <Reveal className="w-full">
          <section
            className={styles.hero}
            aria-labelledby="hero-heading"
          >
            <div className={`${styles.container} ${styles.heroGrid}`}>
              <div className={styles.heroCopy}>
                <span className={styles.eyebrow}>Dr. Jiggles and the Gang</span>
                <h1 id="hero-heading" className={styles.heroTitle}>
                  What&apos;s
                  <br />
                  your mood
                  <br />
                  <span>today?</span>
                </h1>
                <p>
                  A cartoon crew from everyday Lagos, Jelly Blast gummies with
                  attitude, and the official merch. Pick your mood and wear it.
                </p>
                <div className={styles.heroActions}>
                  <Link href="#merch" className={styles.primaryButton}>
                    Shop the merch
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href="#meet-the-gang" className={styles.secondaryButton}>
                    Meet the gang
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <Reveal image className="w-full">
                <Image
                  src="/assets/emoji.png"
                  alt="Smug Dr. Jiggles plush character"
                  width={600}
                  height={600}
                  className={styles.heroCharacter}
                />
              </Reveal>
            </div>
          </section>
        </Reveal>

        <div className={styles.marquee} aria-label="Dr. Jiggles highlights">
          <div className={styles.marqueeTrack}>
            {[0, 1].map((repeat) => (
              <div
                key={repeat}
                className={styles.marqueeGroup}
                aria-hidden={repeat === 1 ? "true" : undefined}
              >
                {[
                  "What's your mood today?",
                  "Official brand merch",
                  "Jelly Blast",
                  "Collect the whole gang",
                ].map((item) => (
                  <span key={item}>
                    {item} <span aria-hidden="true">•</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <Reveal className="w-full">
          <section
            id="meet-the-gang"
            className={styles.gangSection}
            aria-labelledby="gang-heading"
          >
            <div className={`${styles.container} ${styles.gangContent}`}>
              <div className={styles.sectionIntro}>
                <h2 id="gang-heading" className={styles.sectionTitle}>
                  Meet the gang
                </h2>
                <p>
                  An animated cartoon set in everyday Lagos. Seven moods, one lab
                  coat each. Whatever kind of day it is, somebody in the gang is
                  having it too.
                </p>
              </div>
              <div className={styles.moodGrid}>
                {moods.map((mood) => (
                  <article
                    className={`${styles.moodCard} ${mood.cardClass}`}
                    key={mood.name}
                  >
                    <div className={styles.moodArtwork}>
                      <MoodArtwork mood={mood} />
                    </div>
                    <div>
                      <h3>{mood.name}</h3>
                      <p>{mood.line}</p>
                    </div>
                  </article>
                ))}
                <Link href="#merch" className={styles.collectCard}>
                  <div>
                    <h3>
                      Collect
                      <br />
                      the
                      <br />
                      whole
                      <br />
                      gang
                    </h3>
                    <p>
                      Every mood is also a plush bag charm. Clip your favourite on
                      your bag.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2">
                    See the merch
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal className="w-full">
          <DrJigglesMerchSection items={merchItems} />
        </Reveal>
      </main>

      <footer id="contact" className={styles.footer}>
        <div className={`${styles.container} ${styles.footerContent}`}>
          <div className={styles.footerMain}>
            <div className={styles.footerIntro}>
              <Image
                src="/brands/dr-jiggles/logo.png"
                alt="Dr. Jiggles Jelly Blast"
                width={340}
                height={175}
                className={styles.footerLogo}
              />
              <h2>
                Want to stock
                <br />
                the gang?
              </h2>
              <p>Call or write for wholesale, merch orders and partnerships.</p>
            </div>
            <div className={styles.contactDetails}>
              <div>
                <span className="inline-flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  Phone
                </span>
                <a className="inline-flex items-center gap-2" href={`tel:${phoneLink}`}>
                  {phone}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
              <div>
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Email
                </span>
                <a className="inline-flex items-center gap-2" href={`mailto:${email}`}>
                  {email}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
              <div>
                <span className="inline-flex items-center gap-2">
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Website
                </span>
                <a
                  className="inline-flex items-center gap-2"
                  href="https://purpledesserts.com.ng"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Purpledesserts.com.ng
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <p>A product of Purple Desserts Limited.</p>
            <p>Lagos, Nigeria</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
