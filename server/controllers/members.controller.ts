import type { UserRole } from "@/lib/generated/prisma/enums";
import {
  addProjectMemberSchema,
  joinProjectSchema,
  removeProjectMemberSchema,
} from "@/lib/validations/members";
import { canAccessProject } from "@/server/permissions/rbac";
import {
  addProjectMember,
  joinActiveProject,
  listEligibleUsersForProject,
  listJoinableProjectsForTester,
  listProjectMembers,
  removeProjectMember,
} from "@/server/services/members.service";

export const membersController = {
  async listMembers(userId: string, role: UserRole, projectId: string) {
    const allowed = await canAccessProject(userId, role, projectId);
    if (!allowed) {
      return [];
    }
    return listProjectMembers(projectId);
  },

  async listEligibleUsers(projectId: string) {
    return listEligibleUsersForProject(projectId);
  },

  async addMember(input: unknown) {
    const parsed = addProjectMemberSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Invalid member selection." };
    }

    const result = await addProjectMember(
      parsed.data.projectId,
      parsed.data.userId
    );
    if (!result.ok) {
      return { ok: false as const, error: result.error };
    }

    return {
      ok: true as const,
      projectId: parsed.data.projectId,
      userId: parsed.data.userId,
    };
  },

  async removeMember(input: unknown) {
    const parsed = removeProjectMemberSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Invalid member removal request." };
    }

    const result = await removeProjectMember(
      parsed.data.projectId,
      parsed.data.userId
    );
    if (!result.ok) {
      return { ok: false as const, error: result.error };
    }

    return {
      ok: true as const,
      projectId: parsed.data.projectId,
      userId: parsed.data.userId,
    };
  },

  async listJoinableProjects(userId: string) {
    return listJoinableProjectsForTester(userId);
  },

  async joinProject(userId: string, input: unknown) {
    const parsed = joinProjectSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Invalid project ID." };
    }

    const result = await joinActiveProject(userId, parsed.data.projectId);
    if (!result.ok) {
      return { ok: false as const, error: result.error };
    }

    return { ok: true as const, projectId: parsed.data.projectId };
  },
};
