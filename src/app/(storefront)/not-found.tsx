import Link from "next/link";

export default function StorefrontNotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-4">The requested Purple Desserts page is unavailable.</p>
      <Link className="mt-6 inline-block rounded bg-[var(--pd-purple)] px-5 py-3 font-bold text-white" href="/">Back home</Link>
    </main>
  );
}
