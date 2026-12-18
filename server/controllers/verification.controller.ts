import type { UserRole } from "@/lib/generated/prisma/enums";
import {
  addCommentSchema,
  assignBugSchema,
  transitionBugStatusSchema,
} from "@/lib/validations/verification";
import { canAccessProject } from "@/server/permissions/rbac";
import { getBugReportById } from "@/server/services/bug-reports.service";
import {
  addBugComment,
  assignDeveloperToBug,
  listAssignableDevelopers,
  transitionBugStatus,
} from "@/server/services/verification.service";

export const verificationController = {
  async listDevelopers(projectId: string) {
    return listAssignableDevelopers(projectId);
  },

  async assignDeveloper(adminId: string, input: unknown) {
    const parsed = assignBugSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Invalid assignment request." };
    }

    return assignDeveloperToBug({
      bugReportId: parsed.data.bugReportId,
      developerId: parsed.data.developerId,
      adminId,
    });
  },

  async transitionStatus(
    actor: { id: string; role: UserRole },
    input: unknown
  ) {
    const parsed = transitionBugStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Invalid status transition." };
    }

    const report = await getBugReportById(parsed.data.bugReportId);
    if (!report) {
      return { ok: false as const, error: "Bug report not found." };
    }

    const allowed = await canAccessProject(
      actor.id,
      actor.role,
      report.projectId
    );
    if (!allowed) {
      return {
        ok: false as const,
        error: "You do not have access to this project.",
      };
    }

    return transitionBugStatus({
      bugReportId: parsed.data.bugReportId,
      newStatus: parsed.data.newStatus,
      actor,
      note: parsed.data.note,
    });
  },

  async addComment(actor: { id: string; role: UserRole }, input: unknown) {
    const parsed = addCommentSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Comment cannot be empty." };
    }

    const report = await getBugReportById(parsed.data.bugReportId);
    if (!report) {
      return { ok: false as const, error: "Bug report not found." };
    }

    const allowed = await canAccessProject(
      actor.id,
      actor.role,
      report.projectId
    );
    if (!allowed) {
      return {
        ok: false as const,
        error: "You do not have access to this project.",
      };
    }

    return addBugComment({
      bugReportId: parsed.data.bugReportId,
      userId: actor.id,
      content: parsed.data.content,
    });
  },
};
