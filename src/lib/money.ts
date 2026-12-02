export function toKobo(naira: string | number): number {
  const value = typeof naira === "number" ? naira.toString() : naira.trim();
  if (!value) return 0;
  const [whole = "", fraction = ""] = value.split(".");
  if (!/^\d+$/.test(whole) || !/^\d{0,2}$/.test(fraction)) {
    throw new Error("Invalid naira amount");
  }
  const kobo = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(kobo) || kobo < 0) {
    throw new Error("Invalid naira amount");
  }
  return kobo;
}

export function formatNaira(kobo: number): string {
  const whole = Math.floor(kobo / 100);
  const fraction = kobo % 100;
  const formatted = whole.toLocaleString("en-NG");
  return fraction === 0 ? `₦${formatted}` : `₦${formatted}.${fraction.toString().padStart(2, "0")}`;
}
