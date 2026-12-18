"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import {
  archiveProjectSchema,
  createProjectSchema,
  updateProjectSchema,
} from "@/lib/validations/projects";
import {
  canAccessProject,
  requireAuth,
  requireRole,
} from "@/server/permissions/rbac";
import {
  createProject,
  getProjectByIdCached,
  listProjectsForUserCached,
  setProjectStatus,
  updateProject,
} from "@/server/services/projects.service";
import type { ActionResult } from "./auth.controller";

export async function getProjectsAction() {
  const user = await requireAuth();
  return listProjectsForUserCached(user.id, user.role);
}

export async function getProjectByIdAction(projectId: string) {
  const user = await requireAuth();
  const allowed = await canAccessProject(user.id, user.role, projectId);
  if (!allowed) {
    return null;
  }
  return getProjectByIdCached(projectId);
}

export async function createProjectAction(input: {
  name: string;
  description: string;
  applicationName: string;
  applicationVersion: string;
}): Promise<ActionResult<{ id: string }>> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await createProject(admin.id, parsed.data);
  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.userProjects(admin.id));

  return { ok: true, data: { id: result.project.id } };
}

export async function updateProjectAction(input: {
  projectId: string;
  name: string;
  description: string;
  applicationName: string;
  applicationVersion: string;
  status: "ACTIVE" | "ARCHIVED";
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = updateProjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await updateProject(parsed.data);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.project(parsed.data.projectId));
  return { ok: true };
}

export async function setProjectStatusAction(input: {
  projectId: string;
  status: "ACTIVE" | "ARCHIVED";
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const parsed = archiveProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid project status request." };
  }

  const result = await setProjectStatus(parsed.data);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.project(parsed.data.projectId));
  return { ok: true };
}
