"use server";

import { requireAuth } from "@/server/permissions/rbac";
import { evidenceController } from "@/server/controllers/evidence.controller";
import type { ActionResult } from "./auth";

export async function attachConsoleLogsAction(input: {
  bugReportId: string;
  logsJson: string;
}): Promise<ActionResult<{ evidenceId: string }>> {
  const user = await requireAuth();
  const result = await evidenceController.attachConsoleLogs(user, input);

  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  return { ok: true, data: { evidenceId: result.evidence.id } };
}
