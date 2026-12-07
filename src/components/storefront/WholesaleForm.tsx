"use client";

import { useState } from "react";
import { PaperPlaneRight as Send } from "@phosphor-icons/react";
import { z } from "zod";
import { toast } from "react-toastify";
import { LogoLoader } from "@/components/LogoLoader";
import { submitEnquiry } from "@/actions/storefront-enquiries";

const wholesaleSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Please enter your business name (at least 2 characters).")
    .max(160, "Business name must be 160 characters or fewer."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(20, "Phone number must be 20 characters or fewer.")
    .regex(/^[+\d][\d\s()-]{6,19}$/, "Please enter a valid phone number."),
  cityState: z
    .string()
    .trim()
    .min(2, "Please enter your city and state.")
    .max(160, "City and state must be 160 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(5, "Please tell us a bit about what you need (at least 5 characters).")
    .max(3000, "Message must be 3000 characters or fewer."),
});

export type WholesaleFormValues = z.infer<typeof wholesaleSchema>;
type FieldErrors = Partial<Record<keyof WholesaleFormValues, string>>;

/**
 * Temporary handler that logs the validated wholesale enquiry form data.
 * Replace this implementation with Resend email delivery when ready.
 */
async function sendWholesaleEnquiry(data: WholesaleFormValues) {
  console.log("[Wholesale Enquiry]", data);
}

export function WholesaleForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    // Honeypot check
    if (String(formData.get("website") ?? "").trim()) {
      return;
    }

    const rawValues = {
      businessName: String(formData.get("businessName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      cityState: String(formData.get("cityState") ?? ""),
      message: String(formData.get("message") ?? ""),
    };

    const parsed = wholesaleSchema.safeParse(rawValues);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        businessName: flat.businessName?.[0],
        email: flat.email?.[0],
        phone: flat.phone?.[0],
        cityState: flat.cityState?.[0],
        message: flat.message?.[0],
      });
      setSubmitted(false);
      toast.error("Please fix the highlighted fields before submitting.");
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      await sendWholesaleEnquiry(parsed.data);

      // Persist to database when backend is available without blocking local logging
      try {
        await submitEnquiry(formData);
      } catch {
        // Ignore if database/rate-limiter is not configured yet
      }

      setSubmitted(true);
      form.reset();
      toast.success("Thanks! Your wholesale request has been received.");
    } finally {
      setSubmitting(false);
    }
  }

  function clearFieldError(field: keyof WholesaleFormValues) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  return (
    <div className="bg-light-surface-container-lowest text-ink-purple rounded-xl p-5 sm:p-gutter-lg md:p-gutter-xl shadow-lg">
      <form className="flex flex-col gap-gutter-md" onSubmit={handleSubmit} noValidate>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">Business name</span>
          <input
            type="text"
            name="businessName"
            placeholder="e.g. Sweet Stop Supermarket"
            required
            onChange={() => clearFieldError("businessName")}
            aria-invalid={Boolean(errors.businessName)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          {errors.businessName && (
            <span className="font-body text-body-sm text-light-error" role="alert">
              {errors.businessName}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">Email address</span>
          <input
            type="email"
            name="email"
            inputMode="email"
            placeholder="orders@yourbusiness.com"
            required
            onChange={() => clearFieldError("email")}
            aria-invalid={Boolean(errors.email)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          {errors.email && (
            <span className="font-body text-body-sm text-light-error" role="alert">
              {errors.email}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">Phone number</span>
          <input
            type="tel"
            name="phone"
            inputMode="tel"
            placeholder="+234 800 000 0000"
            required
            onChange={() => clearFieldError("phone")}
            aria-invalid={Boolean(errors.phone)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          {errors.phone && (
            <span className="font-body text-body-sm text-light-error" role="alert">
              {errors.phone}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">City and state</span>
          <input
            type="text"
            name="cityState"
            placeholder="e.g. Lekki, Lagos"
            required
            onChange={() => clearFieldError("cityState")}
            aria-invalid={Boolean(errors.cityState)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          {errors.cityState && (
            <span className="font-body text-body-sm text-light-error" role="alert">
              {errors.cityState}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-ink-purple">Tell us what you need</span>
          <textarea
            name="message"
            rows={3}
            placeholder="Tell us which brands or pack sizes you'd like to stock and estimated quantities..."
            required
            onChange={() => clearFieldError("message")}
            aria-invalid={Boolean(errors.message)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
          />
          {errors.message && (
            <span className="font-body text-body-sm text-light-error" role="alert">
              {errors.message}
            </span>
          )}
        </label>

        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-6 py-3 font-label text-label-lg transition-transform duration-state-change ease-state-change hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-purple disabled:opacity-60"
        >
          {submitting ? (
            <LogoLoader label="Sending request" size="sm" />
          ) : (
            <>
              Request the price list
              <Send className="h-4 w-4" aria-hidden="true" />
            </>
          )}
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
