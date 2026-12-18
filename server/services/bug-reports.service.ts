import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/components/cache-keys";
import { prisma } from "@/lib/db/prisma";
import type { UserRole } from "@/lib/generated/prisma/enums";
import {
  inferEvidenceType,
  storeEvidenceFile,
  validateEvidenceFile,
} from "@/lib/storage/evidence-storage";
import type {
  BugReportFilterInput,
  CreateBugReportInput,
} from "@/lib/validations/bug-reports";
import type { EnvironmentInput } from "@/lib/validations/evidence";
import {
  saveEnvironmentForBugReport,
  storeConsoleLogsEvidence,
} from "@/server/services/evidence.service";

export async function listBugReportsForUser(
  userId: string,
  role: UserRole,
  filters?: BugReportFilterInput
) {
  "use cache";
  cacheTag(CACHE_TAGS.bugReports, CACHE_TAGS.userBugReports(userId));
  cacheLife("minutes");

  return prisma.bugReport.findMany({
    where: {
      ...(role === "ADMIN"
        ? {}
        : {
            project: {
              members: {
                some: { userId },
              },
            },
          }),
      ...(filters?.projectId ? { projectId: filters.projectId } : {}),
      ...(filters?.status ? { status: filters.status } : {}),
      ...(filters?.severity ? { severity: filters.severity } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      project: {
        select: { id: true, name: true, applicationName: true },
      },
      tester: {
        select: { id: true, name: true, email: true },
      },
      developer: {
        select: { id: true, name: true, email: true },
      },
      _count: {
        select: { evidences: true, comments: true },
      },
    },
  });
}

export async function getBugReportById(bugReportId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.bugReport(bugReportId));
  cacheLife("minutes");

  return prisma.bugReport.findUnique({
    where: { id: bugReportId },
    include: {
      project: {
        select: {
          id: true,
          name: true,
          applicationName: true,
          applicationVersion: true,
          status: true,
        },
      },
      tester: {
        select: { id: true, name: true, email: true },
      },
      developer: {
        select: { id: true, name: true, email: true },
      },
      evidences: {
        orderBy: { createdAt: "asc" },
      },
      environment: true,
      comments: {
        orderBy: { createdAt: "asc" },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      },
      statusHistory: {
        orderBy: { changedAt: "asc" },
        include: {
          changedBy: {
            select: { id: true, name: true, role: true },
          },
        },
      },
    },
  });
}

async function generateNextBugCode(): Promise<string> {
  const latest = await prisma.bugReport.findFirst({
    orderBy: { createdAt: "desc" },
    select: { bugCode: true },
  });

  let nextNum = 1;
  if (latest?.bugCode) {
    const match = latest.bugCode.match(/BUG-(\d+)/);
    if (match) {
      nextNum = Number.parseInt(match[1], 10) + 1;
    }
  }

  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = `BUG-${String(nextNum + attempt).padStart(4, "0")}`;
    const exists = await prisma.bugReport.findUnique({
      where: { bugCode: candidate },
      select: { id: true },
    });
    if (!exists) {
      return candidate;
    }
  }

  return `BUG-${Date.now().toString().slice(-6)}`;
}

export async function createBugReportWithFiles(params: {
  testerId: string;
  input: CreateBugReportInput;
  files: File[];
  environment?: EnvironmentInput;
  consoleLogs?: string;
}) {
  const { testerId, input, files, environment, consoleLogs } = params;

  const project = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: { id: true, status: true },
  });

  if (!project || project.status !== "ACTIVE") {
    return {
      ok: false as const,
      error: "Selected project is not active or does not exist.",
    };
  }

  for (const file of files) {
    const fileError = validateEvidenceFile(file);
    if (fileError) {
      return { ok: false as const, error: fileError };
    }
  }

  const bugCode = await generateNextBugCode();

  const bugReport = await prisma.bugReport.create({
    data: {
      bugCode,
      projectId: input.projectId,
      testerId,
      title: input.title,
      description: input.description,
      stepsToReproduce: input.stepsToReproduce,
      expectedResult: input.expectedResult,
      actualResult: input.actualResult,
      severity: input.severity,
      status: "SUBMITTED",
      statusHistory: {
        create: {
          changedById: testerId,
          oldStatus: null,
          newStatus: "SUBMITTED",
        },
      },
    },
  });

  if (files.length > 0) {
    const uploaded = await Promise.all(
      files.map(async (file) => {
        const stored = await storeEvidenceFile({
          bugReportId: bugReport.id,
          file,
        });
        return {
          bugReportId: bugReport.id,
          type: inferEvidenceType(stored.mimeType),
          fileUrl: stored.storageKey,
          fileName: stored.fileName,
          mimeType: stored.mimeType,
          fileSize: stored.fileSize,
        };
      })
    );

    await prisma.evidence.createMany({
      data: uploaded,
    });
  }

  if (environment) {
    await saveEnvironmentForBugReport(bugReport.id, environment);
  }

  if (consoleLogs && consoleLogs.trim().length > 0) {
    await storeConsoleLogsEvidence(bugReport.id, consoleLogs);
  }

  return { ok: true as const, bugReport };
}

export async function getEvidenceRecord(evidenceId: string) {
  return prisma.evidence.findUnique({
    where: { id: evidenceId },
    include: {
      bugReport: {
        select: { projectId: true },
      },
    },
  });
}
