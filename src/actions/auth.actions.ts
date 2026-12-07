"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validations/auth";
import { formatZodErrors } from "@/lib/validations/helpers";
import type { ActionResult } from "@/types";

export async function registerAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  try {
    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["Email is already registered."] },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
    await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created! You can now sign in.",
    };
  } catch (error) {
    console.error("Register error:", error);
    return {
      success: false,
      message: "Could not create account. Please try again.",
    };
  }
}
