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
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: {
        name: brand.name,
        slug: brand.slug,
        tagline: "",
        story: "",
        logoUrl: "/placeholder-brand.png",
        cardImageUrl: null,
        heroUrl: "/placeholder-brand.png",
        bgColor: brand.bgColor,
        accentColor: brand.accentColor,
        textColor: theme.textColor,
        sortOrder: brand.sortOrder,
        published: true,
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    await prisma.$disconnect();
    throw error;
  });
