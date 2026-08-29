"use client";

import { Loader2 } from "lucide-react";

type LogoutConfirmDialogProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isPending?: boolean;
};

export default function LogoutConfirmDialog({
  open,
  onConfirm,
  onCancel,
  isPending = false,
}: LogoutConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div
        className="absolute inset-0 bg-black/30"
        onClick={isPending ? undefined : onCancel}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-[#111827]">Log out?</h2>
        <p className="mt-2 text-sm text-[#6B7280]">
          You will need to sign in again to access your dashboard.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="rounded-lg border border-[#F3F4F6] px-4 py-2 text-sm font-medium text-[#6B7280] transition hover:bg-[#F9FAFB] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#B91C1C] disabled:opacity-50"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
