"use client";

import { useState, useTransition } from "react";
import { clearAllVisitsAction } from "@/app/[adminPath]/actions";

type AdminClearVisitsButtonProps = {
  adminPath: string;
  disabled?: boolean;
};

export function AdminClearVisitsButton({
  adminPath,
  disabled = false,
}: AdminClearVisitsButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleConfirm() {
    setOpen(false);
    startTransition(() => {
      void clearAllVisitsAction(adminPath);
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled || pending}
        onClick={() => setOpen(true)}
        className="inline-flex w-fit rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 shadow-sm hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Clear all visits
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="presentation"
          onClick={() => !pending && setOpen(false)}
        >
          <div
            role="dialog"
            aria-labelledby="clear-visits-title"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="clear-visits-title"
              className="text-lg font-bold text-slate-900"
            >
              Delete all visit records?
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Every row in Supabase will be removed. This cannot be undone.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={handleConfirm}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {pending ? "Deleting…" : "Delete all"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}