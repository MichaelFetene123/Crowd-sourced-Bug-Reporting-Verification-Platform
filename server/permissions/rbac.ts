import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import type { BugStatus, UserRole } from "@/lib/generated/prisma/enums";

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

export async function getActiveSessionUser() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
    },
  });

  if (!dbUser || dbUser.accountStatus !== "ACTIVE") {
    return null;
  }

  return dbUser;
}

export async function requireAuth() {
  const user = await getActiveSessionUser();
  if (!user) {
    throw new AuthError("Authentication required.", 401);
  }
  return user;
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }
  return user;
}

export async function canAccessProject(
  userId: string,
  role: UserRole,
  projectId: string
): Promise<boolean> {
  if (role === "ADMIN") {
    return true;
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId,
      },
    },
    select: { id: true },
  });

  return Boolean(membership);
}

const ADMIN_ALLOWED_TRANSITIONS: Record<BugStatus, BugStatus[]> = {
  SUBMITTED: ["UNDER_REVIEW", "ASSIGNED", "REJECTED", "DUPLICATE"],
  UNDER_REVIEW: ["ASSIGNED", "REJECTED", "DUPLICATE"],
  ASSIGNED: ["IN_PROGRESS", "UNDER_REVIEW", "REJECTED", "DUPLICATE"],
  IN_PROGRESS: ["FIXED", "REJECTED", "DUPLICATE"],
  FIXED: ["VERIFIED", "REOPENED", "CLOSED"],
  VERIFIED: ["CLOSED", "REOPENED"],
  CLOSED: ["REOPENED"],
  REJECTED: ["UNDER_REVIEW", "REOPENED"],
  DUPLICATE: ["UNDER_REVIEW", "REOPENED"],
  REOPENED: ["UNDER_REVIEW", "ASSIGNED", "IN_PROGRESS", "REJECTED", "DUPLICATE"],
};

const DEVELOPER_ALLOWED_TRANSITIONS: Partial<Record<BugStatus, BugStatus[]>> = {
  ASSIGNED: ["IN_PROGRESS", "FIXED", "REJECTED", "DUPLICATE"],
  IN_PROGRESS: ["FIXED", "REJECTED", "DUPLICATE"],
  REOPENED: ["IN_PROGRESS", "FIXED"],
};

const TESTER_ALLOWED_TRANSITIONS: Partial<Record<BugStatus, BugStatus[]>> = {
  FIXED: ["VERIFIED", "REOPENED"],
  VERIFIED: ["CLOSED", "REOPENED"],
};

export function canTransitionBugStatus(params: {
  role: UserRole;
  oldStatus: BugStatus;
  newStatus: BugStatus;
  isAssignedDeveloper: boolean;
  isReporter: boolean;
}): boolean {
  const { role, oldStatus, newStatus, isAssignedDeveloper, isReporter } = params;
  if (oldStatus === newStatus) {
    return false;
  }

  if (role === "ADMIN") {
    return ADMIN_ALLOWED_TRANSITIONS[oldStatus]?.includes(newStatus) ?? false;
  }

  if (role === "DEVELOPER" && isAssignedDeveloper) {
    return DEVELOPER_ALLOWED_TRANSITIONS[oldStatus]?.includes(newStatus) ?? false;
  }

  if (role === "TESTER" && isReporter) {
    return TESTER_ALLOWED_TRANSITIONS[oldStatus]?.includes(newStatus) ?? false;
  }

  return false;
}
