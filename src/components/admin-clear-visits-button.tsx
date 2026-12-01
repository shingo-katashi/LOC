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
        기록 전체 삭제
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
              방문 기록을 전부 삭제할까요?
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Supabase에 저장된 모든 방문 기록이 삭제됩니다. 되돌릴 수 없습니다.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={handleConfirm}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {pending ? "삭제 중…" : "전체 삭제 실행"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}