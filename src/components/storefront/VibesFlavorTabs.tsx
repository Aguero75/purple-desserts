"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import styles from "./VibesBrandPage.module.css";

type FlavorCard = {
  name: string;
  description: string;
  price: string;
  image?: string;
  imageAlt?: string;
  tone?: "honey" | "espresso" | "berry";
};

export function VibesFlavorTabs({
  clusters,
  bars,
}: {
  clusters: FlavorCard[];
  bars: FlavorCard[];
}) {
  const [activeTab, setActiveTab] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function selectTab(index: number) {
    setActiveTab(index);
    tabRefs.current[index]?.focus();
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % 2;
    if (event.key === "ArrowLeft") nextIndex = (index + 1) % 2;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectTab(nextIndex);
  }

  const panels = [clusters, bars];
  return (
    <section
      id="flavours"
      className={styles.flavoursSection}
      aria-labelledby="flavours-heading"
    >
      <div className={styles.flavoursContainer}>
        <div className={styles.sectionHeading}>
          <span className={styles.outlineBadge}>Flavours</span>
          <h2 id="flavours-heading">Pick your vibe</h2>
          <h3 id="range-heading">Built for snacking, wherever you are</h3>
        </div>

        <div className={styles.tabs}>
          <div
            className={styles.tabList}
            role="tablist"
            aria-label="Product formats"
          >
            {["Nut clusters 250g", "Snack bars 50g"].map((label, index) => (
              <button
                key={label}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={`vibes-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={activeTab === index}
                aria-controls={
                  index === 0 ? "vibes-clusters-panel" : "vibes-bars-panel"
                }
                tabIndex={activeTab === index ? 0 : -1}
                className={activeTab === index ? styles.tabActive : styles.tab}
                onClick={() => setActiveTab(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {label}
              </button>
            ))}
          </div>

          {panels.map((panel, index) => (
            <div
              key={index}
              id={index === 0 ? "vibes-clusters-panel" : "vibes-bars-panel"}
              role="tabpanel"
              aria-labelledby={`vibes-tab-${index}`}
              tabIndex={0}
              hidden={activeTab !== index}
              className={`${styles.productGrid} ${index === 1 ? styles.barGrid : ""} ${activeTab !== index ? styles.hiddenPanel : ""}`}
            >
              {panel.map((item) => (
                <article className={styles.flavorCard} key={item.name}>
                  {item.image ? (
                    <div
                      className={`${styles.flavorImage} ${item.tone ? styles[item.tone] : ""}`}
                    >
                      <Image
                        src={item.image}
                        alt={item.imageAlt ?? item.name}
                        width={800}
                        height={600}
                      />
                    </div>
                  ) : (
                    <div
                      className={`${styles.barArtwork} ${item.tone ? styles[item.tone] : ""}`}
                      aria-hidden="true"
                    >
                      <span>VIBES</span>
                      <span>50g BAR</span>
                    </div>
                  )}
                  <div className={styles.flavorDetails}>
                    {!item.image && (
                      <span className={styles.barBadge}>50g Bar</span>
                    )}
                    <h3>{item.name}</h3>
                    <p>
                      {item.image
                        ? `${item.description} ${item.price}.`
                        : `${item.description} 50g snack bar, ${item.price}.`}
                    </p>
                    <Link href="#order" className={styles.orderLink}>
                      Order
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
