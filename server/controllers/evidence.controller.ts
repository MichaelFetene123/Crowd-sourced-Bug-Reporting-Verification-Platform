import { canAccessProject } from "@/server/permissions/rbac";
import type { UserRole } from "@/lib/generated/prisma/enums";
import {
  attachConsoleLogsSchema,
  sdkLogsPayloadSchema,
} from "@/lib/validations/evidence";
import { getBugReportById } from "@/server/services/bug-reports.service";
import {
  ingestSdkLogsByCode,
  storeConsoleLogsEvidence,
} from "@/server/services/evidence.service";

export const evidenceController = {
  async attachConsoleLogs(
    user: { id: string; role: UserRole },
    input: unknown
  ) {
    const parsed = attachConsoleLogsSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please provide valid console logs.",
      };
    }

    const report = await getBugReportById(parsed.data.bugReportId);
    if (!report) {
      return { ok: false as const, error: "Bug report not found." };
    }

    const allowed = await canAccessProject(
      user.id,
      user.role,
      report.projectId
    );
    if (!allowed) {
      return {
        ok: false as const,
        error: "You do not have permission to modify this bug report.",
      };
    }

    const evidence = await storeConsoleLogsEvidence(
      report.id,
      parsed.data.logsJson
    );

    return { ok: true as const, evidence };
  },

  async ingestSdkLogs(payload: unknown) {
    const parsed = sdkLogsPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Invalid SDK log payload.",
        issues: parsed.error.flatten().fieldErrors,
      };
    }

    return ingestSdkLogsByCode(parsed.data);
  },
};
