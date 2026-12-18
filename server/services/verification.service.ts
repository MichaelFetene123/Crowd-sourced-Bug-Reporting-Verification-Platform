import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { prisma } from "@/lib/db/prisma";
import type { BugStatus, UserRole } from "@/lib/generated/prisma/enums";
import { canTransitionBugStatus } from "@/server/permissions/rbac";

export async function listAssignableDevelopers(projectId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.projectMembers(projectId), CACHE_TAGS.users);
  cacheLife("minutes");

  return prisma.user.findMany({
    where: {
      accountStatus: "ACTIVE",
      role: "DEVELOPER",
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      projectMembers: {
        where: { projectId },
        select: { id: true },
      },
    },
  });
}

export async function assignDeveloperToBug(params: {
  bugReportId: string;
  developerId: string;
  adminId: string;
}) {
  const { bugReportId, developerId, adminId } = params;

  const [report, developer] = await Promise.all([
    prisma.bugReport.findUnique({
      where: { id: bugReportId },
      select: {
        id: true,
        bugCode: true,
        title: true,
        projectId: true,
        status: true,
        testerId: true,
      },
    }),
    prisma.user.findUnique({
      where: { id: developerId },
      select: { id: true, name: true, role: true, accountStatus: true },
    }),
  ]);

  if (!report) {
    return { ok: false as const, error: "Bug report not found." };
  }
  if (
    !developer ||
    developer.accountStatus !== "ACTIVE" ||
    developer.role !== "DEVELOPER"
  ) {
    return { ok: false as const, error: "Active developer not found." };
  }

  const shouldTransitionToAssigned =
    report.status === "SUBMITTED" || report.status === "UNDER_REVIEW";

  await prisma.$transaction(async (tx) => {
    await tx.bugReport.update({
      where: { id: bugReportId },
      data: {
        developerId,
        ...(shouldTransitionToAssigned ? { status: "ASSIGNED" } : {}),
      },
    });

    if (shouldTransitionToAssigned) {
      await tx.statusHistory.create({
        data: {
          bugReportId,
          changedById: adminId,
          oldStatus: report.status,
          newStatus: "ASSIGNED",
        },
      });
    }

    await tx.projectMember.upsert({
      where: {
        projectId_userId: {
          projectId: report.projectId,
          userId: developerId,
        },
      },
      update: {},
      create: {
        projectId: report.projectId,
        userId: developerId,
      },
    });

    await tx.notification.create({
      data: {
        userId: developerId,
        bugReportId,
        message: `You were assigned to ${report.bugCode}: ${report.title}`,
      },
    });
  });

  return {
    ok: true as const,
    bugReportId,
    projectId: report.projectId,
    notifiedUserIds: [developerId],
  };
}

export async function transitionBugStatus(params: {
  bugReportId: string;
  newStatus: BugStatus;
  actor: { id: string; role: UserRole };
  note?: string;
}) {
  const { bugReportId, newStatus, actor, note } = params;

  const report = await prisma.bugReport.findUnique({
    where: { id: bugReportId },
    select: {
      id: true,
      bugCode: true,
      title: true,
      projectId: true,
      status: true,
      testerId: true,
      developerId: true,
    },
  });

  if (!report) {
    return { ok: false as const, error: "Bug report not found." };
  }

  const allowed = canTransitionBugStatus({
    role: actor.role,
    oldStatus: report.status,
    newStatus,
    isAssignedDeveloper: report.developerId === actor.id,
    isReporter: report.testerId === actor.id,
  });

  if (!allowed) {
    return {
      ok: false as const,
      error: `Cannot transition status from ${report.status} to ${newStatus} with your role.`,
    };
  }

  const notifyTargets = new Set<string>();
  if (report.testerId !== actor.id) notifyTargets.add(report.testerId);
  if (report.developerId && report.developerId !== actor.id) {
    notifyTargets.add(report.developerId);
  }

  await prisma.$transaction(async (tx) => {
    await tx.bugReport.update({
      where: { id: bugReportId },
      data: { status: newStatus },
    });

    await tx.statusHistory.create({
      data: {
        bugReportId,
        changedById: actor.id,
        oldStatus: report.status,
        newStatus,
      },
    });

    if (note && note.trim().length > 0) {
      await tx.comment.create({
        data: {
          bugReportId,
          userId: actor.id,
          content: `[Status → ${newStatus.replaceAll("_", " ")}] ${note.trim()}`,
        },
      });
    }

    if (notifyTargets.size > 0) {
      await tx.notification.createMany({
        data: Array.from(notifyTargets).map((userId) => ({
          userId,
          bugReportId,
          message: `${report.bugCode} status changed from ${report.status.replaceAll("_", " ")} to ${newStatus.replaceAll("_", " ")}.`,
        })),
      });
    }
  });

  return {
    ok: true as const,
    bugReportId,
    projectId: report.projectId,
    notifiedUserIds: Array.from(notifyTargets),
  };
}

export async function addBugComment(params: {
  bugReportId: string;
  userId: string;
  content: string;
}) {
  const { bugReportId, userId, content } = params;

  const report = await prisma.bugReport.findUnique({
    where: { id: bugReportId },
    select: {
      id: true,
      bugCode: true,
      projectId: true,
      testerId: true,
      developerId: true,
    },
  });

  if (!report) {
    return { ok: false as const, error: "Bug report not found." };
  }

  const notifyTargets = new Set<string>();
  if (report.testerId !== userId) notifyTargets.add(report.testerId);
  if (report.developerId && report.developerId !== userId) {
    notifyTargets.add(report.developerId);
  }

  const comment = await prisma.$transaction(async (tx) => {
    const created = await tx.comment.create({
      data: {
        bugReportId,
        userId,
        content,
      },
    });

    if (notifyTargets.size > 0) {
      await tx.notification.createMany({
        data: Array.from(notifyTargets).map((targetId) => ({
          userId: targetId,
          bugReportId,
          message: `New comment on ${report.bugCode}.`,
        })),
      });
    }

    return created;
  });

  return {
    ok: true as const,
    comment,
    bugReportId,
    notifiedUserIds: Array.from(notifyTargets),
  };
}
