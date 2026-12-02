"use client";

export default function StorefrontError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl font-bold">Something went wrong</h1>
      <button type="button" onClick={reset} className="mt-6 rounded bg-[var(--pd-pink)] px-5 py-3 font-bold text-white">Try again</button>
    </main>
  );
}
