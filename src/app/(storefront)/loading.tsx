import { LogoLoader } from "@/components/LogoLoader";

export default function StorefrontLoading() {
  return (
    <main className="flex min-h-[50vh] items-center justify-center">
      <LogoLoader label="Loading page" size="lg" />
    </main>
  );
}
