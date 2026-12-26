"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveProfile, type ProfileState, type ProfileValues } from "./actions";

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled}
      className="signed-primary min-h-11 px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? "Saving..." : "Save profile"}
    </button>
  );
}

function Error({ id, message }: { id: string; message?: string }) {
  return message ? <span id={id} className="text-sm text-rose-600">{message}</span> : null;
}

export default function ProfileForm({ email, initial, loadFailed }: {
  email: string;
  initial: ProfileValues;
  loadFailed: boolean;
}) {
  const [state, action] = useActionState(saveProfile, {
    values: initial,
    errors: {},
  } as ProfileState);

  return (
    <form action={action} className="signed-card border border-white/80 p-5 sm:p-7">
      {state.message && (
        <p role={state.success ? "status" : "alert"}
          className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
            state.success
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}>
          {state.message}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
          First name
          <input name="firstName" required maxLength={50} autoComplete="given-name"
            defaultValue={state.values.firstName} aria-invalid={Boolean(state.errors.firstName)}
            aria-describedby={state.errors.firstName ? "first-name-error" : undefined}
            className="field signed-control w-full" />
          <Error id="first-name-error" message={state.errors.firstName} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
          Last name
          <input name="lastName" required maxLength={50} autoComplete="family-name"
            defaultValue={state.values.lastName} aria-invalid={Boolean(state.errors.lastName)}
            aria-describedby={state.errors.lastName ? "last-name-error" : undefined}
            className="field signed-control w-full" />
          <Error id="last-name-error" message={state.errors.lastName} />
        </label>
      </div>

      <label className="mt-5 grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
        Email <span className="font-normal text-[var(--signed-muted)]">(read-only)</span>
        <input type="email" value={email} readOnly aria-readonly="true"
          className="field signed-control w-full cursor-not-allowed bg-[#f4f9fc] text-[var(--signed-muted)]" />
      </label>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
          Learning purpose
          <select name="learningPurpose" required defaultValue={state.values.learningPurpose}
            aria-invalid={Boolean(state.errors.learningPurpose)}
            className="field signed-control w-full">
            <option value="">Choose a purpose</option>
            <option value="college">College</option>
            <option value="job interviews">Job interviews</option>
            <option value="self-learning">Self-learning</option>
            <option value="other">Other</option>
          </select>
          <Error id="purpose-error" message={state.errors.learningPurpose} />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
          Skill level
          <select name="skillLevel" required defaultValue={state.values.skillLevel}
            aria-invalid={Boolean(state.errors.skillLevel)}
            className="field signed-control w-full">
            <option value="">Choose a level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <Error id="level-error" message={state.errors.skillLevel} />
        </label>
      </div>

      <label className="mt-5 grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
        College or company <span className="font-normal text-[var(--signed-muted)]">(optional)</span>
        <input name="organization" maxLength={100} autoComplete="organization"
          defaultValue={state.values.organization} aria-invalid={Boolean(state.errors.organization)}
          aria-describedby={state.errors.organization ? "organization-error" : undefined}
          className="field signed-control w-full" />
        <Error id="organization-error" message={state.errors.organization} />
      </label>

      <div className="mt-6">
        <SubmitButton disabled={loadFailed} />
      </div>
    </form>
  );
}
