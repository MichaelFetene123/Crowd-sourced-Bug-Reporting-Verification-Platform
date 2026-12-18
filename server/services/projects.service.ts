import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { prisma } from "@/lib/db/prisma";
import type { UserRole } from "@/lib/generated/prisma/enums";
import type {
  ArchiveProjectInput,
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/validations/projects";

export async function listProjectsForUserCached(
  userId: string,
  role: UserRole
) {
  "use cache";
  cacheTag(CACHE_TAGS.projects, CACHE_TAGS.userProjects(userId));
  cacheLife("minutes");

  return prisma.project.findMany({
    where:
      role === "ADMIN"
        ? undefined
        : {
            members: {
              some: { userId },
            },
          },
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: {
          members: true,
          bugReports: true,
        },
      },
    },
  });
}

export async function getProjectByIdCached(projectId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.project(projectId));
  cacheLife("minutes");

  return prisma.project.findUnique({
    where: { id: projectId },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: {
          members: true,
          bugReports: true,
        },
      },
    },
  });
}

export async function createProject(
  adminId: string,
  input: CreateProjectInput
) {
  const project = await prisma.project.create({
    data: {
      name: input.name,
      description: input.description,
      applicationName: input.applicationName,
      applicationVersion: input.applicationVersion,
      status: "ACTIVE",
      createdById: adminId,
    },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: {
          members: true,
          bugReports: true,
        },
      },
    },
  });

  return { ok: true as const, project };
}

export async function updateProject(input: UpdateProjectInput) {
  const existing = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: { id: true },
  });

  if (!existing) {
    return { ok: false as const, error: "Project not found." };
  }

  const project = await prisma.project.update({
    where: { id: input.projectId },
    data: {
      name: input.name,
      description: input.description,
      applicationName: input.applicationName,
      applicationVersion: input.applicationVersion,
      status: input.status,
    },
  });

  return { ok: true as const, project };
}

export async function setProjectStatus(input: ArchiveProjectInput) {
  const existing = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: { id: true },
  });

  if (!existing) {
    return { ok: false as const, error: "Project not found." };
  }

  const project = await prisma.project.update({
    where: { id: input.projectId },
    data: { status: input.status },
  });

  return { ok: true as const, project };
}
