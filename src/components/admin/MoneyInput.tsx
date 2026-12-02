"use client";

export function MoneyInput({
  name,
  defaultValue,
  required,
}: {
  name: string;
  defaultValue?: number;
  required?: boolean;
}) {
  const value = defaultValue == null ? "" : (defaultValue / 100).toFixed(2);
  return (
    <input
      id={name}
      name={name}
      type="number"
      min="0.01"
      step="0.01"
      defaultValue={value}
      required={required}
      className="w-full rounded border px-3 py-2"
      aria-label="Amount in naira"
    />
  );
}
