"use server";

import { updateTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import {
  bugReportFilterSchema,
  createBugReportSchema,
  type BugReportFilterInput,
} from "@/lib/validations/bug-reports";
import { environmentSchema } from "@/lib/validations/evidence";
import { canAccessProject, requireAuth } from "@/server/permissions/rbac";
import {
  createBugReportWithFiles,
  getBugReportById,
  listBugReportsForUser,
} from "@/server/services/bug-reports.service";
import type { ActionResult } from "./auth.controller";

export async function getBugReportsAction(filters?: BugReportFilterInput) {
  const user = await requireAuth();
  const parsed = bugReportFilterSchema.safeParse(filters ?? {});
  const safeFilters = parsed.success ? parsed.data : {};
  return listBugReportsForUser(user.id, user.role, safeFilters);
}

export async function getBugReportByIdAction(bugReportId: string) {
  const user = await requireAuth();
  const report = await getBugReportById(bugReportId);
  if (!report) {
    return null;
  }

  const allowed = await canAccessProject(user.id, user.role, report.projectId);
  if (!allowed) {
    return null;
  }

  return report;
}

export async function createBugReportAction(
  formData: FormData
): Promise<ActionResult<{ id: string; bugCode: string }>> {
  const user = await requireAuth();
  if (user.role !== "TESTER" && user.role !== "ADMIN") {
    return {
      ok: false,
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
      ok: false,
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
      ok: false,
      error: "You must be a member of the selected project to report a bug.",
    };
  }

  const rawFiles = formData.getAll("files");
  const files = rawFiles.filter(
    (entry): entry is File => entry instanceof File && entry.size > 0
  );

  let environment: ReturnType<typeof environmentSchema.parse> | undefined;
  const rawEnvironment = formData.get("environment");
  if (typeof rawEnvironment === "string" && rawEnvironment.trim().length > 0) {
    try {
      const parsedEnv = environmentSchema.safeParse(JSON.parse(rawEnvironment));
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
    return { ok: false, error: result.error };
  }

  updateTag(CACHE_TAGS.projects);
  updateTag(CACHE_TAGS.project(parsed.data.projectId));
  updateTag(CACHE_TAGS.bugReports);
  updateTag(CACHE_TAGS.userBugReports(user.id));

  return {
    ok: true,
    data: { id: result.bugReport.id, bugCode: result.bugReport.bugCode },
  };
}
