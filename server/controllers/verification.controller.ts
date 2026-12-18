"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import type { BugStatus } from "@/lib/generated/prisma/enums";
import {
  addCommentSchema,
  assignBugSchema,
  transitionBugStatusSchema,
} from "@/lib/validations/verification";
import {
  canAccessProject,
  requireAuth,
  requireRole,
} from "@/server/permissions/rbac";
import { getBugReportById } from "@/server/services/bug-reports.service";
import {
  addBugComment,
  assignDeveloperToBug,
  listAssignableDevelopers,
  transitionBugStatus,
} from "@/server/services/verification.service";
import type { ActionResult } from "./auth.controller";

export async function getAssignableDevelopersAction(projectId: string) {
  await requireRole(["ADMIN"]);
  return listAssignableDevelopers(projectId);
}

export async function assignDeveloperAction(input: {
  bugReportId: string;
  developerId: string;
}): Promise<ActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = assignBugSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid assignment request." };
  }

  const result = await assignDeveloperToBug({
    bugReportId: parsed.data.bugReportId,
    developerId: parsed.data.developerId,
    adminId: admin.id,
  });
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.bugReport(result.bugReportId));
  updateTag(CACHE_TAGS.bugReports);
  updateTag(CACHE_TAGS.project(result.projectId));
  updateTag(CACHE_TAGS.projectMembers(result.projectId));
  updateTag(CACHE_TAGS.userProjects(input.developerId));
  updateTag(CACHE_TAGS.userBugReports(result.notifiedUserIds[0]));
  for (const uid of result.notifiedUserIds) {
    updateTag(CACHE_TAGS.notifications(uid));
  }
  return { ok: true };
}

export async function transitionBugStatusAction(input: {
  bugReportId: string;
  newStatus: BugStatus;
  note?: string;
}): Promise<ActionResult> {
  const actor = await requireAuth();
  const parsed = transitionBugStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid status transition." };
  }

  const report = await getBugReportById(parsed.data.bugReportId);
  if (!report) {
    return { ok: false, error: "Bug report not found." };
  }

  const allowed = await canAccessProject(
    actor.id,
    actor.role,
    report.projectId
  );
  if (!allowed) {
    return { ok: false, error: "You do not have access to this project." };
  }

  const result = await transitionBugStatus({
    bugReportId: parsed.data.bugReportId,
    newStatus: parsed.data.newStatus,
    actor,
    note: parsed.data.note,
  });
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.bugReport(result.bugReportId));
  updateTag(CACHE_TAGS.bugReports);
  updateTag(CACHE_TAGS.userBugReports(actor.id));
  for (const uid of result.notifiedUserIds) {
    updateTag(CACHE_TAGS.userBugReports(uid));
    updateTag(CACHE_TAGS.notifications(uid));
  }
  return { ok: true };
}

export async function addCommentAction(input: {
  bugReportId: string;
  content: string;
}): Promise<ActionResult> {
  const actor = await requireAuth();
  const parsed = addCommentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Comment cannot be empty." };
  }

  const report = await getBugReportById(parsed.data.bugReportId);
  if (!report) {
    return { ok: false, error: "Bug report not found." };
  }

  const allowed = await canAccessProject(
    actor.id,
    actor.role,
    report.projectId
  );
  if (!allowed) {
    return { ok: false, error: "You do not have access to this project." };
  }

  const result = await addBugComment({
    bugReportId: parsed.data.bugReportId,
    userId: actor.id,
    content: parsed.data.content,
  });
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.bugReport(result.bugReportId));
  for (const uid of result.notifiedUserIds) {
    updateTag(CACHE_TAGS.notifications(uid));
  }
  return { ok: true };
}
