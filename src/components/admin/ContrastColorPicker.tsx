"use client";


export function ContrastColorPicker({
  bgName = "bgColor",
  accentName = "accentColor",
  bgDefault = "#9C01E6",
  accentDefault = "#A8E6CF",
}: {
  bgName?: string;
  accentName?: string;
  bgDefault?: string;
  accentDefault?: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label>
        Background
        <input className="block h-10 w-full" type="color" name={bgName} defaultValue={bgDefault} />
      </label>
      <label>
        Accent
        <input className="block h-10 w-full" type="color" name={accentName} defaultValue={accentDefault} />
      </label>
    </div>
  );
}
