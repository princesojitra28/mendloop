"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { isValidUsername, normalizeUsername } from "@/lib/username";
import { checkUsernameAvailability } from "../signup/actions";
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

export default function ProfileForm({ email, initial, loadFailed, usernameChangedAt, usernameRequired }: {
  email: string;
  initial: ProfileValues;
  loadFailed: boolean;
  usernameChangedAt: string | null;
  usernameRequired: boolean;
}) {
  const [state, action] = useActionState(saveProfile, {
    values: initial,
    errors: {},
  } as ProfileState);
  const [username, setUsername] = useState(initial.username);
  const [usernameStatus, setUsernameStatus] = useState<"idle" | "checking" | "available" | "taken" | "invalid" | "error">("idle");
  const canChangeUsername = !initial.username
    || !usernameChangedAt
    || Date.parse(usernameChangedAt) + 30 * 24 * 60 * 60 * 1000 <= Date.now();

  useEffect(() => {
    const normalized = normalizeUsername(username);
    if (!normalized || normalized === initial.username) {
      setUsernameStatus("idle");
      return;
    }
    if (!isValidUsername(normalized)) {
      setUsernameStatus("invalid");
      return;
    }
    setUsernameStatus("checking");
    const timer = setTimeout(async () => {
      const result = await checkUsernameAvailability(normalized);
      setUsernameStatus(result.error ? "error" : result.available ? "available" : "taken");
    }, 350);
    return () => clearTimeout(timer);
  }, [username, initial.username]);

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
      {usernameRequired && (
        <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Choose a username to continue using Mendloop.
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
        Username
        <input name="username" required minLength={3} maxLength={20} autoComplete="username"
          value={username}
          readOnly={!canChangeUsername}
          onChange={(event) => setUsername(normalizeUsername(event.currentTarget.value))}
          aria-invalid={Boolean(state.errors.username) || usernameStatus === "taken" || usernameStatus === "invalid"}
          aria-describedby="profile-username-status"
          className={`field signed-control w-full ${!canChangeUsername ? "cursor-not-allowed bg-[#f4f9fc]" : ""}`} />
        <span id="profile-username-status" role="status" className={`text-sm font-normal ${
          usernameStatus === "available" ? "text-emerald-700"
            : usernameStatus === "taken" || usernameStatus === "invalid" || usernameStatus === "error" ? "text-rose-600"
              : "text-[var(--signed-muted)]"
        }`}>
          {state.errors.username
            ?? (usernameStatus === "checking" ? "Checking..."
              : usernameStatus === "available" ? "Available"
                : usernameStatus === "taken" ? "This username is taken."
                  : usernameStatus === "invalid" ? "Use 3-20 lowercase letters, numbers or underscores, starting with a letter."
                    : usernameStatus === "error" ? "Could not check username. Try again."
                      : !canChangeUsername ? "You can change your username once every 30 days."
                        : "3-20 characters: letters, numbers or underscores.")}
        </span>
      </label>

      <label className="mt-5 grid gap-2 text-sm font-semibold text-[var(--signed-ink)]">
        Email <span className="font-normal text-[var(--signed-muted)]">(read-only)</span>
        <input type="email" value={email} readOnly aria-readonly="true"
          className="field signed-control w-full cursor-not-allowed bg-[#f4f9fc] text-[var(--signed-muted)]" />
      </label>

      <label className="mt-5 flex items-start gap-3 rounded-xl border border-[#d6e2ec] bg-[#f4f9fc] p-4">
        <input name="discoverable" type="checkbox" defaultChecked={initial.discoverable}
          className="mt-1 size-4 accent-[var(--signed-accent)]" />
        <span>
          <span className="block font-semibold text-[var(--signed-ink)]">Let others find me</span>
          <span className="mt-1 block text-sm font-normal text-[var(--signed-muted)]">
            Allow other users to find you by username or name.
          </span>
        </span>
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
        <SubmitButton disabled={loadFailed || usernameStatus === "checking" || usernameStatus === "taken" || usernameStatus === "invalid"} />
      </div>
    </form>
  );
}
