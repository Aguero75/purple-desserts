import { PrismaClient } from "@prisma/client";
import { checkTheme } from "../src/lib/contrast";

const prisma = new PrismaClient();

async function main() {
  await prisma.setting.upsert({
    where: { id: "global" },
    update: {},
    create: {
      id: "global",
      businessName: "Purple Desserts",
      contactEmail: "placeholder@example.com",
      contactPhone: "",
      address: "",
      nafdacNumber: "",
      socials: {},
      announcementBar: "Welcome to Purple Desserts",
      receiptFooter: "Thank you for your purchase",
      deliveryNote:
        "Delivery fee is confirmed and billed separately via WhatsApp/email after your order is placed.",
    },
  });

  const brands = [
    { name: "Dr. Jiggles Gummies", slug: "dr-jiggles", bgColor: "#9C01E6", accentColor: "#A8E6CF", sortOrder: 1 },
    { name: "VIBES", slug: "vibes", bgColor: "#E40A7D", accentColor: "#FFF6B7", sortOrder: 2 },
  ];

  for (const brand of brands) {
    const theme = checkTheme(brand.bgColor, brand.accentColor);
    if (!theme.ok) throw new Error(`Invalid seeded theme for ${brand.slug}: ${theme.errors.join(", ")}`);
    const savedBrand = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: {
        name: brand.name,
        slug: brand.slug,
        tagline: "",
        story: "",
        logoUrl: "/placeholder-brand.svg",
        cardImageUrl: null,
        heroUrl: "/placeholder-brand.svg",
        bgColor: brand.bgColor,
        accentColor: brand.accentColor,
        textColor: theme.textColor,
        sortOrder: brand.sortOrder,
        published: true,
      },
    });

    if (brand.slug === "dr-jiggles") {
      const jigglesProducts = [
        {
          name: "Grumpy Bears",
          slug: "grumpy-bears",
          description: "Tangy, chewy gummy bears with a cheeky sour kick.",
          price: 350000,
          sortOrder: 1,
        },
        {
          name: "Sweet and Sour Love",
          slug: "sweet-and-sour-love",
          description: "Heart-shaped gummies balancing sweet fruit and sour sugar.",
          price: 350000,
          sortOrder: 2,
        },
        {
          name: "Peach Rings",
          slug: "peach-rings",
          description: "Juicy peach-flavoured gummy rings made for sharing.",
          price: 350000,
          sortOrder: 3,
        },
      ];
      for (const p of jigglesProducts) {
        await prisma.product.upsert({
          where: { slug: p.slug },
          update: {},
          create: {
            brandId: savedBrand.id,
            name: p.name,
            slug: p.slug,
            description: p.description,
            price: p.price,
            images: [],
            isBestSeller: true,
            sortOrder: p.sortOrder,
            inStock: true,
            status: "PUBLISHED",
          },
        });
      }
    }

    if (brand.slug === "vibes") {
      await prisma.product.upsert({
        where: { slug: "nut-clusters" },
        update: {},
        create: {
          brandId: savedBrand.id,
          name: "Nut Clusters",
          slug: "nut-clusters",
          description: "Crunchy honey and chocolate-coated nut clusters.",
          price: 500000,
          images: [],
          isBestSeller: true,
          sortOrder: 4,
          inStock: true,
          status: "PUBLISHED",
        },
      });
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    await prisma.$disconnect();
    throw error;
  });
