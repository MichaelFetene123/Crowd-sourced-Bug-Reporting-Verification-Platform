"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { projectsController } from "@/server/controllers/projects.controller";
import { requireAuth, requireRole } from "@/server/permissions/rbac";
import type { ActionResult } from "./auth.actions";

export async function getProjectsAction() {
  const user = await requireAuth();
  return projectsController.listForUser(user.id, user.role);
}

export async function getProjectByIdAction(projectId: string) {
  const user = await requireAuth();
  return projectsController.getById(user.id, user.role, projectId);
}

export async function createProjectAction(input: {
  name: string;
  description: string;
  applicationName: string;
  applicationVersion: string;
}): Promise<ActionResult<{ id: string }>> {
  const admin = await requireRole(["ADMIN"]);
  const result = await projectsController.create(admin.id, input);
  if (!result.ok) {
    return result;
  }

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
  const result = await projectsController.update(input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.project(result.projectId));
  return { ok: true };
}

export async function setProjectStatusAction(input: {
  projectId: string;
  status: "ACTIVE" | "ARCHIVED";
}): Promise<ActionResult> {
  await requireRole(["ADMIN"]);
  const result = await projectsController.setStatus(input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.project(result.projectId));
  return { ok: true };
}
