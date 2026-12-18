import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/db/prisma";

async function main() {
  const passwordHash = await bcrypt.hash("password@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@gmail.com" },
    update: { passwordHash },
    create: {
      name: "Platform Admin",
      email: "admin@gmail.com",
      passwordHash,
      role: "ADMIN",
      accountStatus: "ACTIVE",
    },
  });

  const tester = await prisma.user.upsert({
    where: { email: "tester@gmail.com" },
    update: { passwordHash },
    create: {
      name: "Alex Tester",
      email: "tester@gmail.com",
      passwordHash,
      role: "TESTER",
      accountStatus: "ACTIVE",
    },
  });

  const developer = await prisma.user.upsert({
    where: { email: "developer@gmail.com" },
    update: { passwordHash },
    create: {
      name: "Sam Developer",
      email: "developer@gmail.com",
      passwordHash,
      role: "DEVELOPER",
      accountStatus: "ACTIVE",
    },
  });

  const existingProject = await prisma.project.findFirst({
    where: { name: "Customer Portal Web App" },
  });

  const project =
    existingProject ??
    (await prisma.project.create({
      data: {
        name: "Customer Portal Web App",
        description:
          "Public-facing customer self-service portal undergoing beta testing.",
        applicationName: "Customer Portal",
        applicationVersion: "1.4.0-beta",
        status: "ACTIVE",
        createdById: admin.id,
      },
    }));

  await prisma.projectMember.createMany({
    data: [
      { projectId: project.id, userId: tester.id },
      { projectId: project.id, userId: developer.id },
    ],
    skipDuplicates: true,
  });

  const existingBug = await prisma.bugReport.findUnique({
    where: { bugCode: "BUG-0001" },
  });

  if (!existingBug) {
    await prisma.bugReport.create({
      data: {
        bugCode: "BUG-0001",
        projectId: project.id,
        testerId: tester.id,
        developerId: developer.id,
        title: "Checkout submit button remains disabled after fixing email",
        description:
          "When a user enters an invalid email, blurs the field, and then enters a valid email, the submit button stays disabled.",
        stepsToReproduce:
          "1. Open /checkout\n2. Enter invalid email 'abc'\n3. Click outside input\n4. Replace with valid email 'user@example.com'",
        expectedResult: "Submit button becomes enabled.",
        actualResult: "Submit button remains disabled until page reload.",
        severity: "HIGH",
        status: "ASSIGNED",
        environment: {
          create: {
            browser: "Chrome 131",
            operatingSystem: "Windows 11",
            deviceType: "Desktop",
            screenResolution: "1920x1080",
            pageUrl: "https://portal.example.com/checkout",
            applicationVersion: "1.4.0-beta",
          },
        },
        statusHistory: {
          create: [
            {
              changedById: tester.id,
              oldStatus: null,
              newStatus: "SUBMITTED",
            },
            {
              changedById: admin.id,
              oldStatus: "SUBMITTED",
              newStatus: "ASSIGNED",
            },
          ],
        },
      },
    });
  }

  console.log("Seed completed:", {
    admin: admin.email,
    tester: tester.email,
    developer: developer.email,
    project: project.name,
  });
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
