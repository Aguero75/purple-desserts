import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowSquareOut as ExternalLink,
  Envelope as Mail,
  Phone,
} from "@phosphor-icons/react/ssr";
import { VibesFlavorTabs } from "@/components/storefront/VibesFlavorTabs";
import { VibesNavigation } from "@/components/storefront/VibesNavigation";
import { Reveal } from "@/components/storefront/StorefrontMotion";
import { formatNaira } from "@/lib/money";
import styles from "./VibesBrandPage.module.css";

type VibesProduct = {
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
};

const flavorPills = [
  { label: "Undiluted honey", tone: styles.pillEspresso },
  { label: "Milk chocolate", tone: styles.pillHoney },
  { label: "Dark chocolate", tone: styles.pillBerry },
  { label: "Roasted nuts", tone: styles.pillOutline },
  { label: "Mixed nuts", tone: styles.pillPeach },
  { label: "Coconut", tone: styles.pillEspresso },
  { label: "Creamy milk", tone: styles.pillHoney },
  { label: "Sesame seeds", tone: styles.pillBerry },
  { label: "Made in Nigeria", tone: styles.pillOutline },
];

const rangeCards = [
  {
    title: "Honey, chocolate and nuts in every bite.",
    description: "Nut clusters and snack bars, made in Lagos.",
    tone: styles.rangeEspresso,
  },
  {
    title: "250g",
    description: "Nut clusters pouch for sharing.",
    tone: styles.rangeHoney,
    priceKey: "clusters" as const,
  },
  {
    title: "50g",
    description: "Snack bar for the pocket.",
    tone: styles.rangeBerry,
    priceKey: "bars" as const,
  },
  {
    title: "Three bar flavours",
    description:
      "Oat Meal and Creamy Milk, Dark Chocolate and Roasted Nuts, Raw Honey and Mixed Nuts.",
    tone: styles.rangePeach,
  },
  {
    title: "Honey or chocolate",
    description: "Nut clusters in undiluted honey or milk chocolate.",
    tone: styles.rangeDark,
  },
  {
    title: "Made in Nigeria",
    description: "A product of Purple Desserts Limited.",
    tone: styles.rangeOutline,
  },
];

const barFlavors = [
  {
    name: "Oat Meal & Creamy Milk",
    description: "Hearty toasted oats and smooth creamy milk.",
    tone: "honey" as const,
    image: "/brands/vibes/oatmeal.png",
  },
  {
    name: "Dark Chocolate & Roasted Nuts",
    description: "Rich dark chocolate layered with crunchy roasted nuts.",
    tone: "espresso" as const,
    image: "/brands/vibes/milk-chocolate.png",
  },
  {
    name: "Raw Honey & Mixed Nuts",
    description: "Pure raw honey binding a crisp mixed nut crunch.",
    tone: "berry" as const,
    image: "/brands/vibes/undiluted-honey.png",
  },
];

const moments = [
  {
    title: "At your desk",
    description: "A bar in the drawer for the 3pm slump.",
    tone: styles.momentHoney,
  },
  {
    title: "In traffic",
    description: "A pouch in the car for the long way home.",
    tone: styles.momentEspresso,
  },
  {
    title: "With friends",
    description: "One pouch, one table, everyone reaching in.",
    tone: styles.momentBerry,
  },
  {
    title: "On the go",
    description: "A 50g bar fits any bag, any pocket.",
    tone: styles.momentPeach,
  },
];

const questions = [
  {
    question: "What is VIBES?",
    answer:
      "VIBES is a Lagos-made snack brand by Purple Desserts Limited crafting 250g nut cluster pouches and 50g snack bars.",
  },
  {
    question: "What flavours do you have?",
    answer:
      "Our nut clusters include undiluted honey and milk chocolate. The 50g bars come in Oat Meal and Creamy Milk, Dark Chocolate and Roasted Nuts, and Raw Honey and Mixed Nuts.",
    open: true,
  },
  {
    question: "How much does VIBES cost?",
    answer:
      "250g nut cluster pouches are ₦5,000 and 50g snack bars are ₦1,500.",
  },
  {
    question: "Is VIBES safe for nut allergies?",
    answer:
      "No. All VIBES nut clusters and snack bars contain roasted and mixed nuts.",
  },
  {
    question: "Can I buy in bulk or stock VIBES in my shop?",
    answer:
      "Yes! Email purpledessertss@gmail.com or call 09135810050 for wholesale and retail stocking.",
  },
  {
    question: "How do I order?",
    answer:
      "Reach us directly by email or phone below with your chosen pouch or bar and quantity.",
  },
];

function findProduct(products: VibesProduct[], terms: string[]) {
  return products.find((product) => {
    const name = product.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    return terms.some((term) => name.includes(term));
  });
}

function effectivePrice(product: VibesProduct | undefined, fallback: number) {
  return formatNaira(product ? (product.salePrice ?? product.price) : fallback);
}

function WaveDivider({ from, to }: { from: string; to: string }) {
  return (
    <div
      className={styles.wave}
      style={{ backgroundColor: from }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <path
          d="M0 28C120 56 240 0 360 28C480 56 600 0 720 28C840 56 960 0 1080 28C1200 56 1320 0 1440 28V56H0V28Z"
          fill={to}
        />
      </svg>
    </div>
  );
}

export function VibesBrandPage({
  products,
  phone,
  email,
}: {
  products: VibesProduct[];
  phone: string;
  email: string;
}) {
  const clusterProduct =
    findProduct(products, ["undilutedhoney", "milkchocolate", "nutclusters"]) ??
    products[0];
  const barProduct = findProduct(products, [
    "snackbar",
    "oatmeal",
    "darkchocolate",
    "rawhoney",
  ]);
  const clusterPrice = effectivePrice(clusterProduct, 500000);
  const barPrice = effectivePrice(barProduct, 150000);
  const phoneLink = phone.replace(/[^\d+]/g, "");

  return (
    <div className={styles.brandPage}>
      <VibesNavigation />

      <main id="top">
        <Reveal className="w-full">
          <section className={styles.hero}>
            <div className={`${styles.container} ${styles.heroGrid}`}>
              <div className={styles.heroCopy}>
                <span className={styles.heroBadge}>
                  A snack brand by Purple Desserts
                </span>
                <h1>
                  FEEL
                  <br />
                  THE
                  <br />
                  VIBES.
                </h1>
                <p>everywhere you go</p>
                <p>
                  VIBES nut clusters and snack bars, made in Nigeri. Grab a
                  pouch for the table or a bar for the pocket.
                </p>
                <div className={styles.heroActions}>
                  <Link href="#flavours" className={styles.primaryButton}>
                    Shop the range
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href="#order" className={styles.secondaryButton}>
                    Order now
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
                <p className={styles.heroPrices}>
                  250g nut clusters
                  <span aria-hidden="true">|</span> 50g snack bars
                </p>
              </div>
              <Reveal image className={styles.heroImage}>
                <Image
                  src="/assets/vibes3.png"
                  alt="VIBES honey and chocolate nut clusters and snack bar pouches"
                  width={1200}
                  height={850}
                  priority
                />
              </Reveal>
            </div>
          </section>
        </Reveal>

        <WaveDivider from="#F4A62A" to="#FFF4E2" />

        <Reveal className="w-full">
          <section
            className={styles.pillsSection}
            aria-label="VIBES ingredients and origin"
          >
            <div className={`${styles.container} ${styles.pills}`}>
              {flavorPills.map((pill) => (
                <span
                  className={`${styles.pill} ${pill.tone}`}
                  key={pill.label}
                >
                  {pill.label}
                </span>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal className="w-full">
          <section
            id="the-range"
            className={styles.rangeSection}
            aria-labelledby="range-heading"
          >
            {/* <div className={`${styles.container} ${styles.rangeContent}`}>
              <div className={styles.sectionHeading}>
                <span className={styles.outlineBadge}>The range</span>
                <h2 id="range-heading">Built for snacking, wherever you are</h2>
              </div>
              <div className={styles.rangeGrid}>
                {rangeCards.map((card) => (
                  <article
                    className={`${styles.rangeCard} ${card.tone}`}
                    key={card.title}
                  >
                    <h3>{card.title}</h3>
                    <p>
                      {card.description}
                      {card.priceKey === "clusters" ? ` ${clusterPrice}.` : ""}
                      {card.priceKey === "bars" ? ` ${barPrice}.` : ""}
                    </p>
                  </article>
                ))}
              </div>
            </div> */}
          </section>
        </Reveal>

        <Reveal className="w-full">
          <VibesFlavorTabs
            clusters={[
              {
                name: "Undiluted Honey",
                description:
                  "Crunchy nut clusters in undiluted honey. 250g pouch.",
                price: clusterPrice,
                image: "/assets/vibes_pouch_purple_honey.png",
                imageAlt: "VIBES Undiluted Honey 250g nut clusters pouch",
                tone: "honey",
              },
              {
                name: "Milk Chocolate",
                description:
                  "Crunchy nut clusters wrapped in milk chocolate. 250g pouch.",
                price: clusterPrice,
                image: "/assets/vibes_pouch_pink_chocolate.png",
                imageAlt: "VIBES Milk Chocolate 250g nut clusters pouch",
                tone: "espresso",
              },
              {
                name: "Oatmeal",
                description:
                  "Crunchy nut clusters wrapped in oatmeal. 250g pouch.",
                price: clusterPrice,
                image: "/assets/vibes_pouch_cream_honey.png",
                imageAlt: "VIBES Oatmeal 250g nut clusters pouch",
                tone: "espresso",
              },
            ]}
            bars={barFlavors.map((flavor) => ({
              ...flavor,
              price: barPrice,
            }))}
          />
        </Reveal>

        <Reveal className="w-full">
          <section
            className={styles.momentsSection}
            aria-labelledby="moments-heading"
          >
            <div className={`${styles.container} ${styles.momentsContent}`}>
              <div className={styles.sectionHeading}>
                <span className={styles.outlineBadge}>Snack moments</span>
                <h2 id="moments-heading">Open one anywhere</h2>
              </div>
              <div className={styles.momentsGrid}>
                {moments.map((moment) => (
                  <article
                    className={`${styles.momentCard} ${moment.tone}`}
                    key={moment.title}
                  >
                    <h3>{moment.title}</h3>
                    <p>{moment.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        <WaveDivider from="#FFF4E2" to="#2E160B" />

        <Reveal className="w-full">
          <section
            id="our-story"
            className={styles.storySection}
            aria-labelledby="story-heading"
          >
            <div className={`${styles.container} ${styles.storyGrid}`}>
              <h2 id="story-heading">
                Our
                <br />
                Story
              </h2>
              <div className={styles.storyCopy}>
                <p>
                  VIBES is a snack brand from Purple Desserts Limited, a Lagos
                  food innovation company building brands across different food
                  categories.
                </p>
                <p>
                  We started with nut clusters and snack bars, with honey,
                  chocolate, roasted nuts and oats, because a good snack should
                  travel anywhere and still feel like a treat. We want Nigerian
                  brands sitting on the same shelves as the best in the world,
                  and VIBES is one of the first.
                </p>
                <div className={styles.storyLinks}>
                  <span>A product of Purple Desserts Limited</span>
                  <a
                    href="https://purpledesserts.com.ng"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit Purpledesserts.com.ng
                    <ExternalLink
                      className="ml-1 inline h-4 w-4"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <WaveDivider from="#2E160B" to="#FFF4E2" />

        <Reveal className="w-full">
          <section
            id="faq"
            className={styles.faqSection}
            aria-labelledby="faq-heading"
          >
            <div className={styles.faqContainer}>
              <div className={styles.sectionHeading}>
                <span className={styles.outlineBadge}>FAQ</span>
                <h2 id="faq-heading">Got questions?</h2>
              </div>
              <div className={styles.faqList}>
                {questions.map((item) => (
                  <details
                    className={styles.faqItem}
                    key={item.question}
                    open={item.open}
                  >
                    <summary>
                      <span>{item.question}</span>
                      <span className={styles.faqToggle} aria-hidden="true">
                        <span className={styles.faqPlus}>+</span>
                        <span className={styles.faqMinus}>−</span>
                      </span>
                    </summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal className="w-full">
          <section
            id="order"
            className={styles.orderSection}
            aria-labelledby="order-heading"
          >
            <div className={styles.orderContainer}>
              <div className={styles.sectionHeading}>
                <h2 id="order-heading">Ready for a crunch?</h2>
                <p>
                  Tell us which pouch or bar you want and how many. We will take
                  it from there.
                </p>
              </div>
              <div className={styles.contactCards}>
                <article>
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email
                  </span>
                  <p>{email}</p>
                  <a href={`mailto:${email}`}>
                    Email us
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </article>
                <article>
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Phone
                  </span>
                  <p>{phone}</p>
                  <a href={`tel:${phoneLink}`}>
                    Call us
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </article>
              </div>
            </div>
          </section>
        </Reveal>

        <WaveDivider from="#F4A62A" to="#2E160B" />
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.container} ${styles.footerContent}`}>
          <div className={styles.footerTop}>
            <nav aria-label="Footer navigation">
              <Link href="#the-range">The range</Link>
              <Link href="#our-story">Our story</Link>
              <Link href="#faq">FAQ</Link>
              <Link href="#order">Order</Link>
            </nav>
            <p>
              A product of Purple Desserts Limited. © 2026 All rights reserved.
            </p>
          </div>
          <div className={styles.footerWordmark} aria-label="VIBES">
            <svg viewBox="0 0 1000 220" role="img" aria-hidden="true">
              <text
                x="500"
                y="195"
                textAnchor="middle"
                fill="#F4A62A"
                fontFamily="var(--font-fraunces), Georgia, serif"
                fontWeight="900"
                fontSize="250"
                letterSpacing="-6"
              >
                VIBES
              </text>
            </svg>
          </div>
        </div>
      </footer>
    </div>
  );
}
