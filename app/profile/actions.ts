"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";
import { isValidUsername, normalizeUsername } from "@/lib/username";

export type ProfileValues = {
  firstName: string;
  lastName: string;
  learningPurpose: string;
  skillLevel: string;
  organization: string;
  username: string;
  discoverable: boolean;
};

export type ProfileState = {
  values: ProfileValues;
  errors: Partial<Record<"firstName" | "lastName" | "learningPurpose" | "skillLevel" | "organization" | "username", string>>;
  message?: string;
  success?: boolean;
};

const purposes = ["college", "job interviews", "self-learning", "other"];
const levels = ["beginner", "intermediate", "advanced"];

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function saveProfile(_previous: ProfileState, form: FormData): Promise<ProfileState> {
  const values: ProfileValues = {
    firstName: text(form, "firstName"),
    lastName: text(form, "lastName"),
    learningPurpose: text(form, "learningPurpose"),
    skillLevel: text(form, "skillLevel"),
    organization: text(form, "organization"),
    username: normalizeUsername(text(form, "username")),
    discoverable: form.get("discoverable") === "on",
  };
  const errors: ProfileState["errors"] = {};

  if (!values.firstName) errors.firstName = "Enter your first name.";
  else if (values.firstName.length > 50) errors.firstName = "First name must be 50 characters or fewer.";
  if (!values.lastName) errors.lastName = "Enter your last name.";
  else if (values.lastName.length > 50) errors.lastName = "Last name must be 50 characters or fewer.";
  if (!values.username) errors.username = "Choose a username.";
  else if (!isValidUsername(values.username)) errors.username = "Use 3-20 lowercase letters, numbers or underscores, starting with a letter.";
  if (!purposes.includes(values.learningPurpose)) errors.learningPurpose = "Choose a learning purpose.";
  if (!levels.includes(values.skillLevel)) errors.skillLevel = "Choose a skill level.";
  if (values.organization.length > 100) errors.organization = "College or company must be 100 characters or fewer.";

  if (Object.keys(errors).length) return { values, errors };

  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  const usernameResult = await db.rpc("set_username", { p_username: values.username });
  if (usernameResult.error) {
    const message = usernameResult.error.message;
    if (message.includes("already taken") || message.includes("30 days") || message.includes("Invalid username")) {
      return { values, errors: { username: message }, message: "Could not update your username." };
    }
    return { values, errors: {}, message: "Could not save your username. Please try again." };
  }

  const discoverableResult = await db.rpc("set_discoverable", { p_discoverable: values.discoverable });
  if (discoverableResult.error) {
    return { values, errors: {}, message: "Could not save your privacy setting. Please try again." };
  }

  const { error } = await db.rpc("update_profile", {
    p_first_name: values.firstName,
    p_last_name: values.lastName,
    p_learning_purpose: values.learningPurpose,
    p_skill_level: values.skillLevel,
    p_organization: values.organization || null,
  });
  if (error) return {
    values,
    errors: {},
    message: "Could not save your profile. Please try again.",
  };

  return {
    values,
    errors: {},
    success: true,
    message: "Profile saved.",
  };
}
