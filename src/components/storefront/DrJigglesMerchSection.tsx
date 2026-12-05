"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import { formatNaira } from "@/lib/money";
import type { MerchDTO } from "@/lib/catalog";
import { createMerchCartLine } from "@/lib/cart-item";
import styles from "./DrJigglesBrandPage.module.css";
import { useCart } from "./CartProvider";

const merchDesign = [
  {
    category: "T-shirts",
    name: "Oversized White Tee",
    matchTerms: ["oversizedwhitetee", "tshirt", "tee"],
    description: "The whole gang printed large, with the pink Dr. Jiggles logo on the other side.",
    fallbackImage: "/brands/dr-jiggles/smug.png",
    imageAlt: "Dr. Jiggles character artwork for the oversized tee",
    imageClass: styles.teeImage,
  },
  {
    category: "Hoodies",
    name: "Red Mood Hoodie",
    matchTerms: ["redmoodhoodie", "hoodie"],
    description: "A soft red hoodie with the furious face across the chest. Wear it on the days it fits.",
    fallbackImage: "/brands/dr-jiggles/grumpy.png",
    imageAlt: "Dr. Jiggles character artwork for the red mood hoodie",
    imageClass: styles.hoodieImage,
  },
  {
    category: "Lip balms",
    name: "Glow Power Lip Balm",
    matchTerms: ["glowpowerlipbalm", "lipbalm"],
    description: "A pink tube on a keyring, with a Dr. Jiggles logo charm to clip anywhere.",
    fallbackImage: "/brands/dr-jiggles/calm.png",
    imageAlt: "Dr. Jiggles character artwork for the Glow Power lip balm",
    imageClass: styles.balmImage,
  },
  {
    category: "Bag charms",
    name: "Plush Blind Box",
    matchTerms: ["plushblindbox", "blindbox", "bagcharm"],
    description: "What's your mood today? Each plush bag charm comes in a mystery box, so you find out when you open it.",
    fallbackImage: "/brands/dr-jiggles/heartbroken.png",
    imageAlt: "Dr. Jiggles character artwork for the plush blind box",
    imageClass: styles.boxImage,
  },
];

const gangCharacters = [
  { name: "Smug", image: "/brands/dr-jiggles/smug.png" },
  { name: "Heartbroken", image: "/brands/dr-jiggles/heartbroken.png" },
  { name: "Grumpy", image: "/brands/dr-jiggles/grumpy.png" },
  { name: "Calm", image: "/brands/dr-jiggles/calm.png" },
];

function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function DrJigglesMerchSection({ items }: { items: MerchDTO[] }) {
  const [blindBoxItem, setBlindBoxItem] = useState<MerchDTO | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { add } = useCart();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (blindBoxItem && !dialog.open) dialog.showModal();
    if (!blindBoxItem && dialog.open) dialog.close();
  }, [blindBoxItem]);

  function addToCart(item: MerchDTO) {
    add(createMerchCartLine(item));
    toast.success(`${item.name} added to cart`);
  }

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
            const catalogItem = items.find((item) => {
              const itemName = normalizeName(item.name);
              return design.matchTerms.some((term) => itemName.includes(term));
            });
            const image = catalogItem?.imageUrl || design.fallbackImage;
            const isBlindBox = design.name === "Plush Blind Box";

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
                    disabled={!catalogItem || !catalogItem.inStock}
                    onClick={() => {
                      if (!catalogItem) return;
                      if (isBlindBox) setBlindBoxItem(catalogItem);
                      else addToCart(catalogItem);
                    }}
                  >
                    {!catalogItem ? "Unavailable" : catalogItem.inStock ? "Add to cart" : "Out of stock"}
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
        aria-labelledby="blind-box-dialog-title"
        onClose={() => setBlindBoxItem(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setBlindBoxItem(null);
        }}
      >
        <div className={styles.dialogContent}>
          <div className={styles.dialogHeading}>
            <div>
              <span className={styles.dialogEyebrow}>A surprise from the gang</span>
              <h2 id="blind-box-dialog-title">This is a blind box</h2>
            </div>
            <button
              type="button"
              className={styles.dialogClose}
              onClick={() => setBlindBoxItem(null)}
              aria-label="Close blind box details"
            >
              ×
            </button>
          </div>
          <p>
            Your plush character will be chosen at random from the available gang and delivered
            in a mystery box. You can&apos;t choose a character, but here are some of the gang you
            might meet:
          </p>
          <div className={styles.characterGallery} aria-label="Available gang characters">
            {gangCharacters.map((character) => (
              <div className={styles.characterThumbnail} key={character.name}>
                <Image
                  src={character.image}
                  alt={character.name}
                  width={96}
                  height={96}
                  unoptimized
                />
                <span>{character.name}</span>
              </div>
            ))}
          </div>
          <div className={styles.dialogActions}>
            <button
              type="button"
              className={styles.dialogCancel}
              onClick={() => setBlindBoxItem(null)}
            >
              Go back
            </button>
            <button
              type="button"
              className={styles.blindBoxProceed}
              disabled={!blindBoxItem?.inStock}
              onClick={() => {
                if (!blindBoxItem) return;
                addToCart(blindBoxItem);
                setBlindBoxItem(null);
              }}
            >
              Proceed · {blindBoxItem ? formatNaira(blindBoxItem.price) : ""}
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
