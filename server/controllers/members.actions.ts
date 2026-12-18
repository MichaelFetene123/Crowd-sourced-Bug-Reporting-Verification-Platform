"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { membersController } from "@/server/controllers/members.controller";
import { requireAuth, requireRole } from "@/server/permissions/rbac";
import type { ActionResult } from "./auth.actions";

export async function getProjectMembersAction(projectId: string) {
  const user = await requireAuth();
  return membersController.listMembers(user.id, user.role, projectId);
}

export async function getEligibleUsersAction(projectId: string) {
  await requireRole(["ADMIN"]);
  return membersController.listEligibleUsers(projectId);
}

export async function addProjectMemberAction(input: {
  projectId: string;
  userId: string;
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const result = await membersController.addMember(input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.project(result.projectId));
  updateTag(CACHE_TAGS.projectMembers(result.projectId));
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.userProjects(result.userId));
  updateTag(CACHE_TAGS.notifications(result.userId));
  return { ok: true };
}

export async function removeProjectMemberAction(input: {
  projectId: string;
  userId: string;
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const result = await membersController.removeMember(input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.project(result.projectId));
  updateTag(CACHE_TAGS.projectMembers(result.projectId));
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.userProjects(result.userId));
  updateTag(CACHE_TAGS.notifications(result.userId));
  return { ok: true };
}

export async function getJoinableProjectsAction() {
  const user = await requireRole(["TESTER"]);
  return membersController.listJoinableProjects(user.id);
}

export async function joinProjectAction(input: {
  projectId: string;
}): Promise<ActionResult> {
  const user = await requireRole(["TESTER"]);
  const result = await membersController.joinProject(user.id, input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.project(result.projectId));
  updateTag(CACHE_TAGS.projectMembers(result.projectId));
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.userProjects(user.id));
  return { ok: true };
}
