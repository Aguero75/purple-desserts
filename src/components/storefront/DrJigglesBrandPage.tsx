import Image from "next/image";
import Link from "next/link";
import { DrJigglesMerchSection } from "@/components/storefront/DrJigglesMerchSection";
import { DrJigglesNavigation } from "@/components/storefront/DrJigglesNavigation";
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
    image: "/brands/dr-jiggles/smug.png",
    cardClass: styles.smugCard,
  },
  {
    name: "Overjoyed",
    line: "Won the whole day.",
    cardClass: styles.overjoyedCard,
  },
  {
    name: "Heartbroken",
    line: "Someone ate the last one.",
    image: "/brands/dr-jiggles/heartbroken.png",
    cardClass: styles.heartbrokenCard,
  },
  {
    name: "Shhh",
    line: "Keep it between us.",
    cardClass: styles.shhhCard,
  },
  {
    name: "Grumpy",
    line: "Not today. Maybe tomorrow.",
    image: "/brands/dr-jiggles/grumpy.png",
    cardClass: styles.grumpyCard,
  },
  {
    name: "Furious",
    line: "Who touched my gummies?",
    cardClass: styles.furiousCard,
  },
  {
    name: "Calm",
    line: "Everything is fine.",
    image: "/brands/dr-jiggles/calm.png",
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
    <div className={`${styles.moodFace} ${styles[`face${mood.name}`]}`} aria-hidden="true">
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
  const productByName = new Map(products.map((product) => [normalizeName(product.name), product]));
  const phoneLink = phone.replace(/[^\d+]/g, "");

  return (
    <div className={styles.brandPage}>
      <DrJigglesNavigation />

      <main id="top">
        <section className={styles.hero} aria-labelledby="hero-heading">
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
                A cartoon crew from everyday Lagos, Jelly Blast gummies with attitude, and the
                official merch. Pick your mood and wear it.
              </p>
              <div className={styles.heroActions}>
                <Link href="#merch" className={styles.primaryButton}>
                  Shop the merch
                </Link>
                <Link href="#meet-the-gang" className={styles.secondaryButton}>
                  Meet the gang
                </Link>
              </div>
            </div>
            <div className={styles.heroArtwork} aria-label="Meet the Dr. Jiggles characters">
              <div className={styles.heroOrbit} />
              <Image
                src="/brands/dr-jiggles/heartbroken.png"
                alt="Heartbroken Dr. Jiggles plush character"
                width={600}
                height={600}
                className={styles.heroHeartbroken}
              />
              <Image
                src="/brands/dr-jiggles/smug.png"
                alt="Smug Dr. Jiggles plush character"
                width={600}
                height={600}
                className={styles.heroSmug}
              />
              <Image
                src="/brands/dr-jiggles/grumpy.png"
                alt="Grumpy Dr. Jiggles plush character"
                width={600}
                height={600}
                className={styles.heroGrumpy}
              />
            </div>
          </div>
        </section>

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
                An animated cartoon set in everyday Lagos. Seven moods, one lab coat each.
                Whatever kind of day it is, somebody in the gang is having it too.
              </p>
            </div>
            <div className={styles.moodGrid}>
              {moods.map((mood) => (
                <article className={`${styles.moodCard} ${mood.cardClass}`} key={mood.name}>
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
                  <p>Every mood is also a plush bag charm. Clip your favourite on your bag.</p>
                </div>
                <span>See the merch</span>
              </Link>
            </div>
          </div>
        </section>

        <DrJigglesMerchSection items={merchItems} phone={phone} email={email} />

        <section id="gummies" className={styles.gummiesSection} aria-labelledby="gummies-heading">
          <div className={`${styles.container} ${styles.gummiesGrid}`}>
            <div className={styles.gummiesCopy}>
              <Image
                src="/brands/dr-jiggles/jelly-blast-logo.png"
                alt="Dr. Jiggles Jelly Blast"
                width={605}
                height={270}
                className={styles.gummyLogo}
              />
              <h2 id="gummies-heading" className={styles.sectionTitle}>
                Jelly Blast
                <br />
                gummies
              </h2>
              <p>
                The gang started as gummies. Six shapes, each with its own attitude, in 20g minis
                and 150g share packs.
              </p>
              <div className={styles.gummyTypes}>
                {gummyTypes.map((name) => {
                  const product = productByName.get(normalizeName(name));
                  if (product) {
                    return (
                      <Link
                        key={name}
                        href={`/products/${product.slug}`}
                        className={styles.gummyType}
                      >
                        {name}
                      </Link>
                    );
                  }
                  return (
                    <span key={name} className={styles.gummyType}>
                      {name}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className={styles.packGrid}>
              {packs.map((pack) => (
                <article className={styles.packCard} key={pack.name}>
                  <h3>{pack.name}</h3>
                  <dl>
                    {pack.prices.map(([label, price]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{price}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>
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
                <span>Phone</span>
                <a href={`tel:${phoneLink}`}>{phone}</a>
              </div>
              <div>
                <span>Email</span>
                <a href={`mailto:${email}`}>{email}</a>
              </div>
              <div>
                <span>Website</span>
                <a href="https://purpledesserts.com.ng" target="_blank" rel="noopener noreferrer">
                  Purpledesserts.com.ng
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
