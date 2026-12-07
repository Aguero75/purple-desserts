"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, X } from "lucide-react";
import { LogoLoader } from "@/components/LogoLoader";
import { toast } from "react-toastify";

export function ConfirmDialog({
  action,
  id,
  label,
  message,
  title = "Confirm deletion",
}: {
  action: (id: string) => Promise<unknown>;
  id: string;
  label: string;
  message: string;
  title?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !pending) setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, pending]);

  async function handleConfirm() {
    setPending(true);
    setError("");
    try {
      const result = (await action(id)) as { ok?: boolean; error?: string } | undefined;
      if (result && result.ok === false) {
        setError(result.error ?? "Could not delete this item.");
        return;
      }
      setOpen(false);
      toast.success("Deleted successfully.");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className="rounded-full border border-light-error/30 bg-light-surface px-3.5 py-1 font-label text-label-sm text-light-error hover:bg-light-error hover:text-light-on-error transition-colors"
      >
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-royal-purple/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`confirm-title-${id}`}
          aria-describedby={`confirm-desc-${id}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !pending) setOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-xl border border-lavender-eyebrow/40 bg-light-surface-container-lowest p-6 shadow-xl text-left">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-pink-soft text-light-error flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2
                  id={`confirm-title-${id}`}
                  className="font-headline text-title-lg text-ink-purple"
                >
                  {title}
                </h2>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                aria-label="Close confirmation dialog"
                className="w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:bg-lavender-mist hover:text-ink-purple transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p
              id={`confirm-desc-${id}`}
              className="mt-4 font-body text-body-md text-ink-muted text-pretty"
            >
              {message}
            </p>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-pink-soft px-3 py-2 font-body text-body-sm text-light-error"
              >
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="rounded-full border border-lavender-eyebrow/50 bg-light-surface px-5 py-2 font-label text-label-md text-ink-purple hover:bg-lavender-mist transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={handleConfirm}
                className="rounded-full bg-light-error px-5 py-2 font-label text-label-md text-light-on-error hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {pending ? (
                  <LogoLoader
                    label="Deleting"
                    size="sm"
                    className="text-light-on-error"
                  />
                ) : (
                  "Yes, delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
