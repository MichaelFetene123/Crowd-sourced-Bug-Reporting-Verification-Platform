"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { evidenceController } from "@/server/controllers/evidence.controller";
import { requireAuth } from "@/server/permissions/rbac";
import type { ActionResult } from "./auth.actions";

export async function attachConsoleLogsAction(input: {
  bugReportId: string;
  logsJson: string;
}): Promise<ActionResult<{ evidenceId: string }>> {
  const user = await requireAuth();
  const result = await evidenceController.attachConsoleLogs(user, input);

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.bugReport(input.bugReportId));
  updateTag(CACHE_TAGS.bugReports);

  return { ok: true, data: { evidenceId: result.evidence.id } };
}
