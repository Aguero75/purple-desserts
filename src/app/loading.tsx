import { LogoLoader } from "@/components/LogoLoader";

export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-light-surface">
      <LogoLoader label="Loading page" size="lg" />
    </main>
  );
}
