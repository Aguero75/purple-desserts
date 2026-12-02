"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { limiters, getClientIp } from "@/lib/ratelimit";
import { notifyAdmin } from "@/lib/notifications";

const schema = z.object({
  businessName: z.string().trim().min(1).max(160),
  email: z.string().trim().email(),
  cityState: z.string().trim().min(1).max(160),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().min(1).max(3000),
  website: z.string().optional(),
});

export async function submitEnquiry(input: unknown) {
  let record: Record<string, unknown>;
  if (input instanceof FormData) record = Object.fromEntries(input.entries());
  else record = input as Record<string, unknown>;

  const parsed = schema.safeParse(record);
  if (!parsed.success) return { ok: false as const, errors: parsed.error.flatten().fieldErrors };
  if (parsed.data.website) return { ok: true as const };

  const requestHeaders = await headers();
  const limited = await limiters.enquiry.limit(getClientIp(requestHeaders));
  if (!limited.success) return { ok: false as const, errors: { form: ["Please try again later"] } };

  await prisma.enquiry.create({
    data: {
      businessName: parsed.data.businessName,
      email: parsed.data.email,
      cityState: parsed.data.cityState,
      phone: parsed.data.phone,
      message: parsed.data.message,
    },
  });
  after(() => notifyAdmin(
    "New Purple Desserts wholesale enquiry",
    `${parsed.data.businessName}\n${parsed.data.email}\n${parsed.data.cityState}\n${parsed.data.message}`,
  ));
  return { ok: true as const };
}
