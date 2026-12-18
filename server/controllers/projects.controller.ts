import type { UserRole } from "@/lib/generated/prisma/enums";
import {
  archiveProjectSchema,
  createProjectSchema,
  updateProjectSchema,
} from "@/lib/validations/projects";
import { canAccessProject } from "@/server/permissions/rbac";
import {
  createProject,
  getProjectByIdCached,
  listProjectsForUserCached,
  setProjectStatus,
  updateProject,
} from "@/server/services/projects.service";

export const projectsController = {
  async listForUser(userId: string, role: UserRole) {
    return listProjectsForUserCached(userId, role);
  },

  async getById(userId: string, role: UserRole, projectId: string) {
    const allowed = await canAccessProject(userId, role, projectId);
    if (!allowed) {
      return null;
    }
    return getProjectByIdCached(projectId);
  },

  async create(adminId: string, input: unknown) {
    const parsed = createProjectSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    return createProject(adminId, parsed.data);
  },

  async update(input: unknown) {
    const parsed = updateProjectSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const result = await updateProject(parsed.data);
    if (!result.ok) {
      return { ok: false as const, error: result.error };
    }
    return { ok: true as const, projectId: parsed.data.projectId };
  },

  async setStatus(input: unknown) {
    const parsed = archiveProjectSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false as const, error: "Invalid project status request." };
    }

    const result = await setProjectStatus(parsed.data);
    if (!result.ok) {
      return { ok: false as const, error: result.error };
    }
    return { ok: true as const, projectId: parsed.data.projectId };
  },
};
