import "server-only";
import { Resend } from "resend";

export async function notifyAdmin(subject: string, text: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.RESEND_ADMIN_EMAIL;
  if (!apiKey || !to) {
    console.warn("Admin notification skipped: missing Resend configuration");
    return;
  }
  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "Purple Desserts <orders@example.com>",
      to,
      subject,
      text,
    });
  } catch (error) {
    console.error("Failed to send admin notification", error);
  }
}
