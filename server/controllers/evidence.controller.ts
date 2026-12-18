"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import {
  attachConsoleLogsSchema,
  sdkLogsPayloadSchema,
} from "@/lib/validations/evidence";
import { canAccessProject, requireAuth } from "@/server/permissions/rbac";
import { getBugReportById } from "@/server/services/bug-reports.service";
import {
  ingestSdkLogsByCode,
  storeConsoleLogsEvidence,
} from "@/server/services/evidence.service";
import type { ActionResult } from "./auth.controller";

export async function attachConsoleLogsAction(input: {
  bugReportId: string;
  logsJson: string;
}): Promise<ActionResult<{ evidenceId: string }>> {
  const user = await requireAuth();
  const parsed = attachConsoleLogsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Please provide valid console logs." };
  }

  const report = await getBugReportById(parsed.data.bugReportId);
  if (!report) {
    return { ok: false, error: "Bug report not found." };
  }

  const allowed = await canAccessProject(user.id, user.role, report.projectId);
  if (!allowed) {
    return {
      ok: false,
      error: "You do not have permission to modify this bug report.",
    };
  }

  const evidence = await storeConsoleLogsEvidence(
    report.id,
    parsed.data.logsJson
  );

  updateTag(CACHE_TAGS.bugReport(input.bugReportId));
  updateTag(CACHE_TAGS.bugReports);

  return { ok: true, data: { evidenceId: evidence.id } };
}

export async function ingestSdkLogsController(payload: unknown) {
  const parsed = sdkLogsPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: "Invalid SDK log payload.",
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  return ingestSdkLogsByCode(parsed.data);
}
