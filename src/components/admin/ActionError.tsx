export function ActionError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="rounded-lg border border-light-error/20 bg-pink-soft px-3.5 py-2.5 font-body text-body-sm text-light-error"
    >
      {message}
    </p>
  );
}
