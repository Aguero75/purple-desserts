"use client";

export function ConfirmDialog({
  action,
  id,
  label,
  message,
}: {
  action: (id: string) => Promise<unknown>;
  id: string;
  label: string;
  message: string;
}) {
  return (
    <button
      type="button"
      className="text-sm text-red-700"
      onClick={async () => {
        if (window.confirm(message)) await action(id);
      }}
    >
      {label}
    </button>
  );
}
