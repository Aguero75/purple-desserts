"use client";

import { useState } from "react";
import { submitEnquiry } from "@/actions/storefront-enquiries";

export function WholesaleForm() {
  const [submitted, setSubmitted] = useState(false);

  async function submit(formData: FormData) {
    const result = await submitEnquiry(formData);
    if (result.ok) setSubmitted(true);
  }

  return (
    <div className="bg-light-surface-container-lowest text-ink-purple rounded-xl p-5 sm:p-gutter-lg md:p-gutter-xl shadow-lg">
      <form className="flex flex-col gap-gutter-md" action={submit}>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">Business name</span>
          <input
            type="text"
            name="businessName"
            required
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">Email address</span>
          <input
            type="email"
            name="email"
            inputMode="email"
            required
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">City and state</span>
          <input
            type="text"
            name="cityState"
            required
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">Tell us what you need</span>
          <textarea
            name="message"
            rows={3}
            required
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
        </label>

        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-6 py-3 font-label text-label-lg transition-transform duration-state-change ease-state-change hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-purple"
        >
          Request the price list
        </button>

        {submitted && (
          <p className="font-body text-body-sm text-light-tertiary text-center" role="status">
            Thanks! Your wholesale request has been received.
          </p>
        )}
      </form>
    </div>
  );
}
