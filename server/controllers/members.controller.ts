"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import {
  addProjectMemberSchema,
  joinProjectSchema,
  removeProjectMemberSchema,
} from "@/lib/validations/members";
import {
  canAccessProject,
  requireAuth,
  requireRole,
} from "@/server/permissions/rbac";
import {
  addProjectMember,
  joinActiveProject,
  listEligibleUsersForProject,
  listJoinableProjectsForTester,
  listProjectMembers,
  removeProjectMember,
} from "@/server/services/members.service";
import type { ActionResult } from "./auth.controller";

export async function getProjectMembersAction(projectId: string) {
  const user = await requireAuth();
  const allowed = await canAccessProject(user.id, user.role, projectId);
  if (!allowed) {
    return [];
  }
  return listProjectMembers(projectId);
}

export async function getEligibleUsersAction(projectId: string) {
  await requireRole(["ADMIN"]);
  return listEligibleUsersForProject(projectId);
}

export async function addProjectMemberAction(input: {
  projectId: string;
  userId: string;
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = addProjectMemberSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid member selection." };
  }

  const result = await addProjectMember(
    parsed.data.projectId,
    parsed.data.userId
  );
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.project(parsed.data.projectId));
  updateTag(CACHE_TAGS.projectMembers(parsed.data.projectId));
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.userProjects(parsed.data.userId));
  updateTag(CACHE_TAGS.notifications(parsed.data.userId));
  return { ok: true };
}

export async function removeProjectMemberAction(input: {
  projectId: string;
  userId: string;
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = removeProjectMemberSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid member removal request." };
  }

  const result = await removeProjectMember(
    parsed.data.projectId,
    parsed.data.userId
  );
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.project(parsed.data.projectId));
  updateTag(CACHE_TAGS.projectMembers(parsed.data.projectId));
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.userProjects(parsed.data.userId));
  return { ok: true };
}

export async function getJoinableProjectsAction() {
  const user = await requireRole(["TESTER"]);
  return listJoinableProjectsForTester(user.id);
}

export async function joinProjectAction(input: {
  projectId: string;
}): Promise<ActionResult> {
  const user = await requireRole(["TESTER"]);
  const parsed = joinProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid project ID." };
  }

  const result = await joinActiveProject(user.id, parsed.data.projectId);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.project(parsed.data.projectId));
  updateTag(CACHE_TAGS.projectMembers(parsed.data.projectId));
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.userProjects(user.id));
  return { ok: true };
}
