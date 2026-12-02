import type { Metadata } from "next";

export const metadata: Metadata = { title: "About | Purple Desserts" };

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold">About Purple Desserts</h1>
      <p className="mt-6 text-lg">Purple Desserts Limited makes celebrations sweeter through colourful confectionery, gummies and VIBES.</p>
    </main>
  );
}
