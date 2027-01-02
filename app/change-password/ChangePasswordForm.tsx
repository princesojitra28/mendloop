"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { changePassword, type ChangePasswordErrorCode, type ChangePasswordState } from "./actions";

const ERROR_MESSAGES: Record<ChangePasswordErrorCode, string> = {
  required: "All password fields are required.",
  too_short: "New password must be at least 8 characters.",
  mismatch: "New passwords do not match.",
  same_as_current: "New password must be different from your current password.",
  wrong_current: "Your current password is incorrect.",
  update_failed: "Could not update your password. Please try again.",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="signed-primary min-h-11 px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Updating…" : "Update password"}
    </button>
  );
}

const initialState: ChangePasswordState = {};

export default function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, initialState);

  if (state.success) {
    return (
      <div className="mt-6 grid gap-4">
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Your password has been updated.
        </p>
        <Link
          prefetch={false}
          href="/challenges"
          className="signed-primary inline-flex min-h-11 items-center justify-center px-5 py-2.5 text-sm font-semibold"
        >
          Go to challenges
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
        Current password
        <input
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
          className="field signed-control w-full"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
        New password
        <input
          name="newPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="field signed-control w-full"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
        Confirm new password
        <input
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="field signed-control w-full"
        />
      </label>
      {state.error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {ERROR_MESSAGES[state.error]}
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
