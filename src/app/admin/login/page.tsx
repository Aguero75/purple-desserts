import Image from "next/image";
import Link from "next/link";
import { signInWithPassword } from "@/actions/auth";

export default function AdminLoginPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-royal-purple to-royal-purple-bright flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-light-surface-container-lowest text-ink-purple rounded-xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col gap-2 mb-6">
          <Link href="/" className="flex items-center gap-2.5 self-start">
            <Image
              src="/assets/purple_logo.jpeg"
              alt="Purple Desserts logo"
              width={36}
              height={36}
              sizes="36px"
              priority
              className="h-9 w-9 rounded-lg object-cover shrink-0"
            />
            <span className="font-headline text-title-md text-royal-purple">Purple Desserts</span>
          </Link>
          <span className="font-label text-label-sm uppercase text-ink-muted mt-2">
            Admin Portal
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-ink-purple">Sign in</h1>
          <p className="font-body text-body-sm text-ink-muted">
            Manage brands, products, orders, and blog posts.
          </p>
        </div>

        <form action={signInWithPassword} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-ink-purple">Email</span>
            <input
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
              name="email"
              type="email"
              placeholder="admin@purpledesserts.com"
              required
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-ink-purple">Password</span>
            <input
              className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-ink-purple placeholder:text-ink-muted/60 focus:border-royal-purple focus:ring-2 focus:ring-royal-purple/20"
              name="password"
              type="password"
              placeholder="••••••••"
              required
            />
          </label>
          <button
            className="mt-2 w-full rounded-full bg-bubblegum-pink text-on-bubblegum-pink px-6 py-3 font-label text-label-lg transition-transform duration-state-change hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-purple"
            type="submit"
          >
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
