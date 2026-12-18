"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { usersController } from "@/server/controllers/users.controller";
import { requireAuth, requireRole } from "@/server/permissions/rbac";
import type { ActionResult } from "./auth.actions";

export async function getUsersAction() {
  await requireRole(["ADMIN"]);
  return usersController.listUsers();
}

export async function getMyProfileAction() {
  const user = await requireAuth();
  return usersController.getProfile(user.id);
}

export async function updateProfileAction(input: {
  name: string;
  currentPassword?: string;
  newPassword?: string;
}): Promise<ActionResult> {
  const user = await requireAuth();
  const result = await usersController.updateProfile(user.id, input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.user(user.id));
  updateTag(CACHE_TAGS.users);
  return { ok: true };
}

export async function adminCreateUserAction(input: {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "TESTER" | "DEVELOPER";
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const result = await usersController.adminCreateUser(input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.users);
  return { ok: true };
}

export async function adminUpdateUserAction(input: {
  userId: string;
  name: string;
  role: "ADMIN" | "TESTER" | "DEVELOPER";
  accountStatus: "ACTIVE" | "DEACTIVATED";
}): Promise<ActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const result = await usersController.adminUpdateUser(admin.id, input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.users);
  updateTag(CACHE_TAGS.user(input.userId));
  return { ok: true };
}
