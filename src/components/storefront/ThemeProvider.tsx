import { pickTextColor } from "@/lib/contrast";

export function ThemeProvider({
  bgColor,
  accentColor,
  children,
}: {
  bgColor: string;
  accentColor: string;
  children: React.ReactNode;
}) {
  const style = {
    "--brand-bg": bgColor,
    "--brand-accent": accentColor,
    "--brand-text": pickTextColor(bgColor),
    "--brand-on-accent": pickTextColor(accentColor),
  } as React.CSSProperties;
  return <div style={style}>{children}</div>;
}
