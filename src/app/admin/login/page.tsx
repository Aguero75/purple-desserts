import { signInWithPassword } from "@/actions/auth";

export default function AdminLoginPage() {
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">Admin login</h1>
      <form action={signInWithPassword} className="mt-6 space-y-4">
        <label className="block">
          Email
          <input className="mt-1 block w-full border p-2" name="email" type="email" required />
        </label>
        <label className="block">
          Password
          <input className="mt-1 block w-full border p-2" name="password" type="password" required />
        </label>
        <button className="rounded bg-purple-700 px-4 py-2 text-white" type="submit">
          Sign in
        </button>
      </form>
    </main>
  );
}
