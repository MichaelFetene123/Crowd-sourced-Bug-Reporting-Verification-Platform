"use server";

import { authController } from "@/server/controllers/auth.controller";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };

export async function loginAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  return authController.login(input);
}

export async function registerAction(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  return authController.register(input);
}

export async function logoutAction() {
  return authController.logout();
}
