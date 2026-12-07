"use client";

import {
  ArrowCounterClockwise as RotateCcw,
  WarningCircle as CircleAlert,
} from "@phosphor-icons/react";

export default function StorefrontError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-4 py-20 text-center">
      <CircleAlert className="mx-auto mb-4 h-10 w-10 text-light-error" aria-hidden="true" />
      <h1 className="text-4xl font-bold">Something went wrong</h1>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded bg-[var(--pd-pink)] px-5 py-3 font-bold text-white"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Try again
      </button>
    </main>
  );
}
