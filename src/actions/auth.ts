"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getI18n } from "@/i18n/server";
import type { T } from "@/i18n/translate";
import { createSession, destroySession } from "@/lib/auth";
import { db } from "@/lib/db";
import { fieldErrors, formValues, type ActionState } from "@/lib/form";
import { safeRedirect } from "@/lib/utils";

const email = (t: T) => z.string().trim().toLowerCase().email(t("validation.email"));

const loginSchema = (t: T) =>
  z.object({
    email: email(t),
    password: z.string().min(1, t("validation.password")),
  });

const registerSchema = (t: T) =>
  z.object({
    name: z.string().trim().min(2, t("validation.fullName")).max(80),
    email: email(t),
    phone: z.string().trim().max(20).optional(),
    password: z.string().min(8, t("validation.passwordLength")).max(100),
  });

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getI18n();
  const values = formValues(formData, ["email"]);
  const parsed = loginSchema(t).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.password))) {
    return { error: t("validation.badLogin"), values };
  }

  await createSession(user);
  redirect(safeRedirect(formData.get("next"), user.role === "ADMIN" ? "/admin" : "/account"));
}

export async function register(_: ActionState, formData: FormData): Promise<ActionState> {
  const { t } = await getI18n();
  const values = formValues(formData, ["name", "email", "phone"]);
  const parsed = registerSchema(t).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const exists = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { fieldErrors: { email: t("validation.emailTaken") }, values };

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
