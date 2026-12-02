const profiles = ["Jiggles", "Fizz", "Berry", "Mango", "Mint", "Cocoa"];

export function MeetTheGang() {
  return (
    <section aria-labelledby="gang-heading" className="mt-16">
      <h2 id="gang-heading" className="text-3xl font-bold">Meet the Gang</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        {profiles.map((name) => (
          <article key={name} className="rounded-xl border p-6 text-center">
            <div className="mx-auto h-24 w-24 rounded-full" style={{ background: "var(--brand-accent)" }} />
            <h3 className="mt-3 font-bold">{name}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
