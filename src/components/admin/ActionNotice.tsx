export function ActionNotice({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p
      role="status"
      className="rounded-lg bg-lavender-tint px-3.5 py-2.5 font-body text-body-sm text-royal-purple"
    >
      {message}
    </p>
  );
}
