"use server";

import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase";
import { supabaseAdmin } from "@/lib/admin";
import { isValidUsername, normalizeUsername } from "@/lib/username";

export type SignupState = {
  values: {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    learningPurpose: string;
    skillLevel: string;
    organization: string;
  };
  errors: Partial<Record<"firstName" | "lastName" | "email" | "username" | "password" | "confirmPassword" | "learningPurpose" | "skillLevel" | "organization", string>>;
  message?: string;
  success?: boolean;
};

const purposes = ["college", "job interviews", "self-learning", "other"];
const levels = ["beginner", "intermediate", "advanced"];

async function availability(username: string, clientKey: string) {
  const { data, error } = await supabaseAdmin().rpc("check_username_available", {
    p_username: username,
    p_client_key: clientKey,
  });
  if (error) return { available: false, error: "Could not check username. Try again." };
  return { available: Boolean(data) };
}

export async function checkUsernameAvailability(username: string) {
  const h = await headers();
  const clientKey = h.get("x-forwarded-for")?.split(",")[0]?.trim()
    || h.get("x-real-ip")
    || "unknown";
  return availability(normalizeUsername(username), clientKey);
}

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function rawText(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

export async function signup(_previous: SignupState, form: FormData): Promise<SignupState> {
  const values = {
    firstName: text(form, "firstName"),
    lastName: text(form, "lastName"),
    email: text(form, "email"),
    username: normalizeUsername(text(form, "username")),
    learningPurpose: text(form, "learningPurpose"),
    skillLevel: text(form, "skillLevel"),
    organization: text(form, "organization"),
  };
  const password = rawText(form, "password");
  const confirmPassword = rawText(form, "confirmPassword");
  const errors: SignupState["errors"] = {};

  if (!values.firstName) errors.firstName = "Enter your first name.";
  else if (values.firstName.length > 50) errors.firstName = "First name must be 50 characters or fewer.";
  if (!values.lastName) errors.lastName = "Enter your last name.";
  else if (values.lastName.length > 50) errors.lastName = "Last name must be 50 characters or fewer.";
  if (!values.email) errors.email = "Enter your email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address.";
  if (!values.username) errors.username = "Choose a username.";
  else if (!isValidUsername(values.username)) errors.username = "Use 3-20 lowercase letters, numbers or underscores, starting with a letter.";
  if (!password) errors.password = "Enter a password.";
  else if (password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (!confirmPassword) errors.confirmPassword = "Confirm your password.";
  else if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";
  if (!purposes.includes(values.learningPurpose)) errors.learningPurpose = "Choose a learning purpose.";
  if (!levels.includes(values.skillLevel)) errors.skillLevel = "Choose a skill level.";
  if (values.organization.length > 100) errors.organization = "College or company must be 100 characters or fewer.";

  if (Object.keys(errors).length) return { values, errors };

  const h = await headers();
  const clientKey = h.get("x-forwarded-for")?.split(",")[0]?.trim()
    || h.get("x-real-ip")
    || "unknown";
  const check = await availability(values.username, clientKey);
  if (check.error) return { values, errors: { username: check.error } };
  if (!check.available) return { values, errors: { username: "This username is taken." } };

  const db = await supabaseServer();
  const { data, error } = await db.auth.signUp({
    email: values.email,
    password,
    options: {
      data: {
        first_name: values.firstName,
        last_name: values.lastName,
        username: values.username,
        learning_purpose: values.learningPurpose,
        skill_level: values.skillLevel,
        organization: values.organization || null,
      },
    },
  });
  const alreadyExists = error?.code === "user_already_exists"
    || (data.user !== null && data.user.identities?.length === 0);
  if (alreadyExists) return {
    values,
    errors: { email: "This email is already used. Please log in instead." },
  };
  if (error) return {
    values,
    errors: { email: error.message },
    message: "Could not create your account. Check the details and try again.",
  };

  return {
    values: { ...values, email: "" },
    errors: {},
    success: true,
    message: "Check your email to confirm your account, then log in.",
  };
}
