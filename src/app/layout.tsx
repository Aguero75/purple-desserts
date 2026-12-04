import type { Metadata } from "next";
import {
  Anton,
  Baloo_2,
  Fraunces,
  Geologica,
  Poppins,
  Nunito,
  Plus_Jakarta_Sans,
  Rubik,
  Red_Hat_Mono,
} from "next/font/google";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const redHatMono = Red_Hat_Mono({
  variable: "--font-redhat-mono",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "Purple Desserts Limited — Sweet things, made in Lagos.",
  description:
    "Purple Desserts Limited is the home of Dr. Jiggles Gummies and VIBES snack bars. Playful treats and good-mood snacks, made by Lagos for Lagos.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${anton.variable} ${geologica.variable} ${fraunces.variable} ${baloo.variable} ${poppins.variable} ${nunito.variable} ${jakarta.variable} ${rubik.variable} ${redHatMono.variable} bg-light-surface text-ink-purple font-body antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
