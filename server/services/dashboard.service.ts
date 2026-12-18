import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { prisma } from "@/lib/db/prisma";
import type { UserRole } from "@/lib/generated/prisma/enums";

export async function getDashboardSummaryCached(
  userId: string,
  role: UserRole
) {
  "use cache";
  cacheTag(
    CACHE_TAGS.projects,
    CACHE_TAGS.bugReports,
    CACHE_TAGS.userProjects(userId),
    CACHE_TAGS.userBugReports(userId)
  );
  cacheLife("minutes");

  const projectWhere =
    role === "ADMIN"
      ? undefined
      : {
          members: {
            some: { userId },
          },
        };

  const bugWhere =
    role === "ADMIN"
      ? {}
      : role === "DEVELOPER"
        ? {
            OR: [
              { developerId: userId },
              { project: { members: { some: { userId } } } },
            ],
          }
        : {
            project: {
              members: {
                some: { userId },
              },
            },
          };

  const [
    projectCount,
    totalBugs,
    assignedToMeCount,
    reportedByMeCount,
    statusGroups,
    severityGroups,
    recentBugs,
  ] = await Promise.all([
    prisma.project.count({ where: projectWhere }),
    prisma.bugReport.count({ where: bugWhere }),
    prisma.bugReport.count({
      where: {
        developerId: userId,
        status: { in: ["ASSIGNED", "IN_PROGRESS", "REOPENED"] },
      },
    }),
    prisma.bugReport.count({
      where: { testerId: userId },
    }),
    prisma.bugReport.groupBy({
      by: ["status"],
      where: bugWhere,
      _count: { _all: true },
    }),
    prisma.bugReport.groupBy({
      by: ["severity"],
      where: bugWhere,
      _count: { _all: true },
    }),
    prisma.bugReport.findMany({
      where: bugWhere,
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        project: { select: { id: true, name: true } },
        tester: { select: { id: true, name: true } },
        developer: { select: { id: true, name: true } },
      },
    }),
  ]);

  return {
    projectCount,
    totalBugs,
    assignedToMeCount,
    reportedByMeCount,
    byStatus: statusGroups.map((g) => ({
      status: g.status,
      count: g._count._all,
    })),
    bySeverity: severityGroups.map((g) => ({
      severity: g.severity,
      count: g._count._all,
    })),
    recentBugs,
  };
}
