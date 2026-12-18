import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { prisma } from "@/lib/db/prisma";

export async function listProjectMembers(projectId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.projectMembers(projectId));
  cacheLife("minutes");

  return prisma.projectMember.findMany({
    where: { projectId },
    orderBy: { joinedAt: "asc" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          accountStatus: true,
        },
      },
    },
  });
}

export async function listEligibleUsersForProject(projectId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.projectMembers(projectId), CACHE_TAGS.users);
  cacheLife("minutes");

  return prisma.user.findMany({
    where: {
      accountStatus: "ACTIVE",
      role: { in: ["TESTER", "DEVELOPER"] },
      projectMembers: {
        none: { projectId },
      },
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
}

export async function addProjectMember(projectId: string, userId: string) {
  const [project, user] = await Promise.all([
    prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, name: true },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, accountStatus: true, role: true },
    }),
  ]);

  if (!project) {
    return { ok: false as const, error: "Project not found." };
  }
  if (!user || user.accountStatus !== "ACTIVE") {
    return { ok: false as const, error: "Active user not found." };
  }

  const existing = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });

  if (existing) {
    return {
      ok: false as const,
      error: "User is already a member of this project.",
    };
  }

  const member = await prisma.$transaction(async (tx) => {
    const created = await tx.projectMember.create({
      data: { projectId, userId },
    });

    await tx.notification.create({
      data: {
        userId,
        message: `You were added to testing project: ${project.name}`,
      },
    });

    return created;
  });

  return { ok: true as const, member };
}

export async function removeProjectMember(projectId: string, userId: string) {
  const existing = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });

  if (!existing) {
    return { ok: false as const, error: "Membership record not found." };
  }

  await prisma.projectMember.delete({
    where: { id: existing.id },
  });

  return { ok: true as const };
}

export async function listJoinableProjectsForTester(userId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.projects, CACHE_TAGS.userProjects(userId));
  cacheLife("minutes");

  return prisma.project.findMany({
    where: {
      status: "ACTIVE",
      members: {
        none: { userId },
      },
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          members: true,
          bugReports: true,
        },
      },
    },
  });
}

export async function joinActiveProject(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, status: true },
  });

  if (!project || project.status !== "ACTIVE") {
    return {
      ok: false as const,
      error: "Project is not available to join.",
    };
  }

  const existing = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });

  if (existing) {
    return { ok: false as const, error: "You are already a member." };
  }

  await prisma.projectMember.create({
    data: { projectId, userId },
  });

  return { ok: true as const };
}
