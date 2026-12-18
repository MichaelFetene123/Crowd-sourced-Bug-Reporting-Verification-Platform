import { afterAll, describe, expect, it } from "bun:test";
import { rm } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/db/prisma";
import { readEvidenceResource } from "../../lib/storage/evidence-storage";
import { createBugReportWithFiles } from "../../server/services/bug-reports.service";
import { ingestSdkLogsByCode } from "../../server/services/evidence.service";
import { addProjectMember } from "../../server/services/members.service";
import {
  listUserNotificationsCached,
  markNotificationAsRead,
} from "../../server/services/notifications.service";
import {
  addBugComment,
  assignDeveloperToBug,
  transitionBugStatus,
} from "../../server/services/verification.service";

describe("Live Database Integration: Bug Lifecycle & Evidence", () => {
  const runId = Date.now().toString();
  const createdUserIds: string[] = [];
  const createdProjectIds: string[] = [];
  const createdBugIds: string[] = [];

  afterAll(async () => {
    for (const bugId of createdBugIds) {
      await rm(path.join(process.cwd(), "storage", "evidence", bugId), {
        recursive: true,
        force: true,
      });
    }
    if (createdProjectIds.length > 0) {
      await prisma.project.deleteMany({
        where: { id: { in: createdProjectIds } },
      });
    }
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("executes full project -> bug -> evidence -> SDK -> assign -> fix -> verify flow", async () => {
    const passwordHash = await bcrypt.hash("TestPass123!", 10);

    const [admin, tester, developer] = await Promise.all([
      prisma.user.create({
        data: {
          name: "Int Admin",
          email: `int-admin-${runId}@example.com`,
          passwordHash,
          role: "ADMIN",
        },
      }),
      prisma.user.create({
        data: {
          name: "Int Tester",
          email: `int-tester-${runId}@example.com`,
          passwordHash,
          role: "TESTER",
        },
      }),
      prisma.user.create({
        data: {
          name: "Int Dev",
          email: `int-dev-${runId}@example.com`,
          passwordHash,
          role: "DEVELOPER",
        },
      }),
    ]);

    createdUserIds.push(admin.id, tester.id, developer.id);

    const project = await prisma.project.create({
      data: {
        name: `Integration Project ${runId}`,
        description: "End-to-end DB integration test project.",
        applicationName: "Test App",
        applicationVersion: "2.0.0",
        createdById: admin.id,
      },
    });
    createdProjectIds.push(project.id);

    const addTester = await addProjectMember(project.id, tester.id);
    const addDev = await addProjectMember(project.id, developer.id);
    expect(addTester.ok).toBe(true);
    expect(addDev.ok).toBe(true);

    const screenshot = new File(["fake-png-content"], "bug.png", {
      type: "image/png",
    });

    const created = await createBugReportWithFiles({
      testerId: tester.id,
      input: {
        projectId: project.id,
        title: "Integration test bug",
        description: "Verifying DB + local storage persistence.",
        stepsToReproduce: "1. Open app\n2. Click button",
        expectedResult: "Works",
        actualResult: "Fails",
        severity: "HIGH",
      },
      files: [screenshot],
      environment: {
        browser: "Google Chrome",
        operatingSystem: "Windows",
        deviceType: "Desktop",
        screenResolution: "1920x1080",
        pageUrl: "https://example.com/test",
        applicationVersion: "2.0.0",
      },
    });

    expect(created.ok).toBe(true);
    if (!created.ok) return;
    createdBugIds.push(created.bugReport.id);

    const evidences = await prisma.evidence.findMany({
      where: { bugReportId: created.bugReport.id },
    });
    expect(evidences.length).toBe(1);
    const storedFile = await readEvidenceResource(evidences[0].fileUrl);
    expect(storedFile?.kind).toBe("buffer");

    const sdkResult = await ingestSdkLogsByCode({
      sdkKey: project.sdkKey,
      bugCode: created.bugReport.bugCode,
      logs: [
        {
          level: "error",
          message: "Failed with token=abc12345",
          timestamp: new Date().toISOString(),
        },
      ],
    });
    expect(sdkResult.ok).toBe(true);

    const assigned = await assignDeveloperToBug({
      bugReportId: created.bugReport.id,
      developerId: developer.id,
      adminId: admin.id,
    });
    expect(assigned.ok).toBe(true);

    const devFix = await transitionBugStatus({
      bugReportId: created.bugReport.id,
      newStatus: "FIXED",
      actor: { id: developer.id, role: "DEVELOPER" },
      note: "Fixed validation handler.",
    });
    expect(devFix.ok).toBe(true);

    const devCannotVerify = await transitionBugStatus({
      bugReportId: created.bugReport.id,
      newStatus: "VERIFIED",
      actor: { id: developer.id, role: "DEVELOPER" },
    });
    expect(devCannotVerify.ok).toBe(false);

    const testerVerify = await transitionBugStatus({
      bugReportId: created.bugReport.id,
      newStatus: "VERIFIED",
      actor: { id: tester.id, role: "TESTER" },
    });
    expect(testerVerify.ok).toBe(true);

    const commentResult = await addBugComment({
      bugReportId: created.bugReport.id,
      userId: tester.id,
      content: "Confirmed fixed in staging.",
    });
    expect(commentResult.ok).toBe(true);

    const history = await prisma.statusHistory.findMany({
      where: { bugReportId: created.bugReport.id },
      orderBy: { changedAt: "asc" },
    });
    expect(history.map((h) => h.newStatus)).toEqual([
      "SUBMITTED",
      "ASSIGNED",
      "FIXED",
      "VERIFIED",
    ]);

    const devNotifications = await prisma.notification.findMany({
      where: { userId: developer.id },
    });
    expect(devNotifications.length).toBeGreaterThan(0);

    const markRead = await markNotificationAsRead(
      developer.id,
      devNotifications[0].id
    );
    expect(markRead.ok).toBe(true);
    void listUserNotificationsCached;
  }, 30000);
});
