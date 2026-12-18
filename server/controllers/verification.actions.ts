"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import type { BugStatus } from "@/lib/generated/prisma/enums";
import { verificationController } from "@/server/controllers/verification.controller";
import { requireAuth, requireRole } from "@/server/permissions/rbac";
import type { ActionResult } from "./auth.actions";

export async function getAssignableDevelopersAction(projectId: string) {
  await requireRole(["ADMIN"]);
  return verificationController.listDevelopers(projectId);
}

export async function assignDeveloperAction(input: {
  bugReportId: string;
  developerId: string;
}): Promise<ActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const result = await verificationController.assignDeveloper(admin.id, input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.bugReport(result.bugReportId));
  updateTag(CACHE_TAGS.bugReports);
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
  const result = await verificationController.transitionStatus(actor, input);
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
  const result = await verificationController.addComment(actor, input);
  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.bugReport(result.bugReportId));
  for (const uid of result.notifiedUserIds) {
    updateTag(CACHE_TAGS.notifications(uid));
  }
  return { ok: true };
}
