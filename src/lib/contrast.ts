export function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(normalized)) {
    return [
      parseInt(normalized[1] + normalized[1], 16),
      parseInt(normalized[2] + normalized[2], 16),
      parseInt(normalized[3] + normalized[3], 16),
    ];
  }
  if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
    return [
      parseInt(normalized.slice(1, 3), 16),
      parseInt(normalized.slice(3, 5), 16),
      parseInt(normalized.slice(5, 7), 16),
    ];
  }
  throw new Error(`Invalid hex colour: ${hex}`);
}

function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function contrastRatio(first: string, second: string): number {
  const lighter = Math.max(relativeLuminance(first), relativeLuminance(second));
  const darker = Math.min(relativeLuminance(first), relativeLuminance(second));
  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsAA(ratio: number): boolean {
  return ratio >= 4.5;
}

export function pickTextColor(background: string): "#111111" | "#FFFFFF" {
  const dark = contrastRatio(background, "#111111");
  const light = contrastRatio(background, "#FFFFFF");
  return dark >= light ? "#111111" : "#FFFFFF";
}

export function checkTheme(bg: string, accent: string) {
  const textColor = pickTextColor(bg);
  const onAccent = pickTextColor(accent);
  const backgroundTextRatio = contrastRatio(textColor, bg);
  const accentTextRatio = contrastRatio(onAccent, accent);
  const accentContrast = contrastRatio(accent, bg);
  const errors: string[] = [];

  if (!meetsAA(backgroundTextRatio)) {
    errors.push("Body text contrast on background is below WCAG AA");
  }
  if (!meetsAA(accentTextRatio)) {
    errors.push("Text contrast on accent is below WCAG AA");
  }
  if (accentContrast < 3) {
    errors.push("Accent contrast against background is below 3:1");
  }

  return { ok: errors.length === 0, textColor, onAccent, errors };
}
