"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import type { BugReportFilterInput } from "@/lib/validations/bug-reports";
import { bugReportsController } from "@/server/controllers/bug-reports.controller";
import { requireAuth } from "@/server/permissions/rbac";
import type { ActionResult } from "./auth.actions";

export async function getBugReportsAction(filters?: BugReportFilterInput) {
  const user = await requireAuth();
  return bugReportsController.list(user.id, user.role, filters);
}

export async function getBugReportByIdAction(bugReportId: string) {
  const user = await requireAuth();
  return bugReportsController.getById(user.id, user.role, bugReportId);
}

export async function createBugReportAction(
  formData: FormData
): Promise<ActionResult<{ id: string; bugCode: string }>> {
  const user = await requireAuth();
  const result = await bugReportsController.create(user, formData);

  if (!result.ok) {
    return result;
  }

  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.project(result.projectId));
  updateTag(CACHE_TAGS.bugReports);
  updateTag(CACHE_TAGS.userBugReports(user.id));

  return {
    ok: true,
    data: { id: result.bugReport.id, bugCode: result.bugReport.bugCode },
  };
}
