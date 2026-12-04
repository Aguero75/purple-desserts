"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { formatNaira } from "@/lib/money";
import type { MerchDTO } from "@/lib/catalog";
import styles from "./DrJigglesBrandPage.module.css";

const merchDesign = [
  {
    category: "T-shirts",
    name: "Oversized White Tee",
    description: "The whole gang printed large, with the pink Dr. Jiggles logo on the other side.",
    fallbackImage: "/brands/dr-jiggles/smug.png",
    imageAlt: "Dr. Jiggles character artwork for the oversized tee",
    imageClass: styles.teeImage,
  },
  {
    category: "Bag charms",
    name: "Plush Blind Box",
    description: "What's your mood today? Each plush bag charm comes in a mystery box, so you find out when you open it.",
    fallbackImage: "/brands/dr-jiggles/heartbroken.png",
    imageAlt: "Dr. Jiggles character artwork for the plush blind box",
    imageClass: styles.boxImage,
  },
  {
    category: "Hoodies",
    name: "Red Mood Hoodie",
    description: "A soft red hoodie with the furious face across the chest. Wear it on the days it fits.",
    fallbackImage: "/brands/dr-jiggles/grumpy.png",
    imageAlt: "Dr. Jiggles character artwork for the red mood hoodie",
    imageClass: styles.hoodieImage,
  },
  {
    category: "Lip balms",
    name: "Glow Power Lip Balm",
    description: "A pink tube on a keyring, with a Dr. Jiggles logo charm to clip anywhere.",
    fallbackImage: "/brands/dr-jiggles/calm.png",
    imageAlt: "Dr. Jiggles character artwork for the Glow Power lip balm",
    imageClass: styles.balmImage,
  },
];

function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function DrJigglesMerchSection({
  items,
  phone,
  email,
}: {
  items: MerchDTO[];
  phone: string;
  email: string;
}) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedItem && !dialog.open) dialog.showModal();
    if (!selectedItem && dialog.open) dialog.close();
  }, [selectedItem]);

  const phoneLink = phone.replace(/[^\d+]/g, "");

  return (
    <section id="merch" className={styles.merchSection} aria-labelledby="merch-heading">
      <div className={styles.container}>
        <div className={styles.merchIntro}>
          <span className={styles.launchBadge}>Launched November 25</span>
          <h2 id="merch-heading" className={styles.sectionTitle}>
            Official brand merch
          </h2>
          <p>
            T-shirts, bag charms, hoodies and lip balms. Wear the mood, clip the mood, glow with it.
          </p>
        </div>

        <div className={styles.merchGrid}>
          {merchDesign.map((design) => {
            const designName = normalizeName(design.name);
            const catalogItem = items.find((item) => {
              const itemName = normalizeName(item.name);
              return itemName.length > 0 && (itemName.includes(designName) || designName.includes(itemName));
            });
            const image = catalogItem?.imageUrl || design.fallbackImage;

            return (
              <article className={styles.merchCard} key={design.name}>
                <div className={`${styles.merchImage} ${design.imageClass}`}>
                  <Image
                    src={image}
                    alt={catalogItem ? catalogItem.name : design.imageAlt}
                    width={800}
                    height={600}
                    unoptimized
                  />
                </div>
                <div className={styles.merchDetails}>
                  <span className={styles.categoryBadge}>{design.category}</span>
                  <h3>{design.name}</h3>
                  <p>{design.description}</p>
                </div>
                <div className={styles.merchAction}>
                  <span className={styles.merchPrice}>
                    {catalogItem ? formatNaira(catalogItem.price) : "Contact for price"}
                  </span>
                  <button
                    type="button"
                    className={styles.orderButton}
                    disabled={catalogItem?.inStock === false}
                    onClick={() => setSelectedItem(design.name)}
                  >
                    {catalogItem?.inStock === false ? "Out of stock" : "Order now"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={styles.orderDialog}
        aria-labelledby="order-dialog-title"
        onClose={() => setSelectedItem(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelectedItem(null);
        }}
      >
        <div className={styles.dialogContent}>
          <div className={styles.dialogHeading}>
            <div>
              <span className={styles.dialogEyebrow}>Official brand merch</span>
              <h2 id="order-dialog-title">Order {selectedItem}</h2>
            </div>
            <button
              type="button"
              className={styles.dialogClose}
              onClick={() => setSelectedItem(null)}
              aria-label="Close order dialog"
            >
              ×
            </button>
          </div>
          <p>
            Reach Purple Desserts Limited on {phone} or {email} to order your {selectedItem}.
          </p>
          <div className={styles.dialogActions}>
            <a href={`tel:${phoneLink}`} className={styles.dialogCall}>
              Call {phone}
            </a>
            <a href={`mailto:${email}`} className={styles.dialogEmail}>
              Email to order
            </a>
          </div>
        </div>
      </dialog>
    </section>
  );
}
