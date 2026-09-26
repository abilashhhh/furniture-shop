"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fieldErrors, formValues, type ActionState } from "@/lib/form";
import { safeRedirect } from "@/lib/utils";

const email = z.string().trim().toLowerCase().email("Enter a valid email address");

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email,
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(8, "Use at least 8 characters").max(100),
});

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData, ["email"]);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password))) {
    return { error: "That email and password don't match our records.", values };
  }

  await createSession(user);
  redirect(safeRedirect(formData.get("next"), user.role === "ADMIN" ? "/admin" : "/account"));
}

export async function register(_: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData, ["name", "email", "phone"]);
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const exists = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { fieldErrors: { email: "An account with this email already exists." }, values };

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      password: await bcrypt.hash(parsed.data.password, 10),
    },
  });

  await createSession(user);
  redirect(safeRedirect(formData.get("next"), "/account"));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
