"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import {
  adminCreateUserSchema,
  adminDeleteUserSchema,
  adminUpdateUserSchema,
  updateProfileSchema,
} from "@/lib/validations/users";
import { requireAuth, requireRole } from "@/server/permissions/rbac";
import {
  adminCreateUser,
  adminDeleteUser,
  adminUpdateUser,
  getUserProfileCached,
  listUsersCached,
  updateUserProfile,
} from "@/server/services/users.service";
import type { ActionResult } from "./auth.controller";

export async function getUsersAction() {
  await requireRole(["ADMIN"]);
  return listUsersCached();
}

export async function getMyProfileAction() {
  const user = await requireAuth();
  return getUserProfileCached(user.id);
}

export async function updateProfileAction(input: {
  name: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
}): Promise<ActionResult> {
  const user = await requireAuth();
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await updateUserProfile(user.id, parsed.data);
  if (!result.ok) {
    return { ok: false, error: result.error };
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
  const parsed = adminCreateUserSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await adminCreateUser(parsed.data);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.users);
  return { ok: true };
}

export async function adminUpdateUserAction(input: {
  userId: string;
  name: string;
  email: string;
  role: "ADMIN" | "TESTER" | "DEVELOPER";
  accountStatus: "ACTIVE" | "DEACTIVATED";
}): Promise<ActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = adminUpdateUserSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await adminUpdateUser(admin.id, parsed.data);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.users);
  updateTag(CACHE_TAGS.user(input.userId));
  return { ok: true };
}

export async function adminDeleteUserAction(input: {
  userId: string;
}): Promise<ActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = adminDeleteUserSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid user ID." };
  }

  const result = await adminDeleteUser(admin.id, parsed.data.userId);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.users);
  updateTag(CACHE_TAGS.user(parsed.data.userId));
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.bugReports);
  return { ok: true };
}
