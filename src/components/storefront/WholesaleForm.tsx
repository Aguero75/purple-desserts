"use client";

import { useState } from "react";
import { submitEnquiry } from "@/actions/storefront-enquiries";

export function WholesaleForm() {
  const [submitted, setSubmitted] = useState(false);
  async function submit(formData: FormData) {
    const result = await submitEnquiry(formData);
    if (result.ok) setSubmitted(true);
  }
  if (submitted) return <p className="rounded border bg-white p-6 font-bold">Thank you. We will be in touch.</p>;
  return (
    <form className="grid gap-3 rounded-xl border bg-white p-6" action={submit}>
      <h2 className="text-2xl font-bold">Wholesale enquiries</h2>
      <input name="businessName" required placeholder="Business name" className="rounded border p-2" />
      <input name="email" type="email" required placeholder="Email" className="rounded border p-2" />
      <input name="cityState" required placeholder="City / State" className="rounded border p-2" />
      <input name="phone" placeholder="Phone (optional)" className="rounded border p-2" />
      <textarea name="message" required placeholder="Your message" className="rounded border p-2" />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button className="rounded bg-[var(--pd-purple)] px-4 py-3 font-bold text-white" type="submit">
        Make an enquiry
      </button>
    </form>
  );
}
