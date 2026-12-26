"use server";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

export type ProfileValues = {
  firstName: string;
  lastName: string;
  learningPurpose: string;
  skillLevel: string;
  organization: string;
};

export type ProfileState = {
  values: ProfileValues;
  errors: Partial<Record<keyof ProfileValues, string>>;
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
  };
  const errors: ProfileState["errors"] = {};

  if (!values.firstName) errors.firstName = "Enter your first name.";
  else if (values.firstName.length > 50) errors.firstName = "First name must be 50 characters or fewer.";
  if (!values.lastName) errors.lastName = "Enter your last name.";
  else if (values.lastName.length > 50) errors.lastName = "Last name must be 50 characters or fewer.";
  if (!purposes.includes(values.learningPurpose)) errors.learningPurpose = "Choose a learning purpose.";
  if (!levels.includes(values.skillLevel)) errors.skillLevel = "Choose a skill level.";
  if (values.organization.length > 100) errors.organization = "College or company must be 100 characters or fewer.";

  if (Object.keys(errors).length) return { values, errors };

  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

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
