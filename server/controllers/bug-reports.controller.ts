import type { UserRole } from "@/lib/generated/prisma/enums";
import {
  bugReportFilterSchema,
  createBugReportSchema,
  type BugReportFilterInput,
} from "@/lib/validations/bug-reports";
import { environmentSchema } from "@/lib/validations/evidence";
import { canAccessProject } from "@/server/permissions/rbac";
import {
  createBugReportWithFiles,
  getBugReportById,
  listBugReportsForUser,
} from "@/server/services/bug-reports.service";

export const bugReportsController = {
  async list(userId: string, role: UserRole, filters?: BugReportFilterInput) {
    const parsed = bugReportFilterSchema.safeParse(filters ?? {});
    const safeFilters = parsed.success ? parsed.data : {};
    return listBugReportsForUser(userId, role, safeFilters);
  },

  async getById(userId: string, role: UserRole, bugReportId: string) {
    const report = await getBugReportById(bugReportId);
    if (!report) {
      return null;
    }

    const allowed = await canAccessProject(userId, role, report.projectId);
    if (!allowed) {
      return null;
    }

    return report;
  },

  async create(
    user: { id: string; role: UserRole },
    formData: FormData
  ) {
    if (user.role !== "TESTER" && user.role !== "ADMIN") {
      return {
        ok: false as const,
        error: "Only Beta Testers or Administrators can submit bug reports.",
      };
    }

    const rawInput = {
      projectId: String(formData.get("projectId") ?? ""),
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      stepsToReproduce: String(formData.get("stepsToReproduce") ?? ""),
      expectedResult: String(formData.get("expectedResult") ?? ""),
      actualResult: String(formData.get("actualResult") ?? ""),
      severity: String(formData.get("severity") ?? ""),
    };

    const parsed = createBugReportSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const allowed = await canAccessProject(
      user.id,
      user.role,
      parsed.data.projectId
    );
    if (!allowed) {
      return {
        ok: false as const,
        error: "You must be a member of the selected project to report a bug.",
      };
    }

    const rawFiles = formData.getAll("files");
    const files = rawFiles.filter(
      (entry): entry is File => entry instanceof File && entry.size > 0
    );

    let environment: ReturnType<typeof environmentSchema.parse> | undefined;
    const rawEnvironment = formData.get("environment");
    if (
      typeof rawEnvironment === "string" &&
      rawEnvironment.trim().length > 0
    ) {
      try {
        const parsedEnv = environmentSchema.safeParse(
          JSON.parse(rawEnvironment)
        );
        if (parsedEnv.success) {
          environment = parsedEnv.data;
        }
      } catch {
        // Ignore malformed environment JSON
      }
    }

    const rawConsoleLogs = formData.get("consoleLogs");
    const consoleLogs =
      typeof rawConsoleLogs === "string" ? rawConsoleLogs : undefined;

    const result = await createBugReportWithFiles({
      testerId: user.id,
      input: parsed.data,
      files,
      environment,
      consoleLogs,
    });

    if (!result.ok) {
      return { ok: false as const, error: result.error };
    }

    return {
      ok: true as const,
      bugReport: result.bugReport,
      projectId: parsed.data.projectId,
    };
  },
};
