import { cacheLife, cacheTag } from "next/cache";
import bcrypt from "bcryptjs";
import { CACHE_TAGS } from "@/components/cache-keys";
import { prisma } from "@/lib/db/prisma";
import type {
  AdminCreateUserInput,
  AdminUpdateUserInput,
  UpdateProfileInput,
} from "@/lib/validations/users";

export async function listUsersCached() {
  "use cache";
  cacheTag(CACHE_TAGS.users);
  cacheLife("minutes");

  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          projectMembers: true,
          submittedBugs: true,
          assignedBugs: true,
        },
      },
    },
  });
}

export async function getUserProfileCached(userId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.user(userId));
  cacheLife("minutes");

  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      createdAt: true,
    },
  });
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true, passwordHash: true },
  });

  if (!user) {
    return { ok: false as const, error: "User not found." };
  }

  let nextEmail: string | undefined;
  if (input.email && user.role === "ADMIN") {
    const normalized = input.email.toLowerCase();
    if (normalized !== user.email) {
      const conflict = await prisma.user.findUnique({
        where: { email: normalized },
        select: { id: true },
      });
      if (conflict) {
        return {
          ok: false as const,
          error: "A user with this email already exists.",
        };
      }
      nextEmail = normalized;
    }
  }

  let nextPasswordHash: string | undefined;
  if (input.newPassword && input.newPassword.length > 0) {
    const matches = await bcrypt.compare(
      input.currentPassword ?? "",
      user.passwordHash
    );
    if (!matches) {
      return { ok: false as const, error: "Current password is incorrect." };
    }
    nextPasswordHash = await bcrypt.hash(input.newPassword, 12);
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      ...(nextEmail ? { email: nextEmail } : {}),
      ...(nextPasswordHash ? { passwordHash: nextPasswordHash } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
    },
  });

  return { ok: true as const, user: updated };
}

export async function adminCreateUser(input: AdminCreateUserInput) {
  const email = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return {
      ok: false as const,
      error: "A user with this email already exists.",
    };
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      passwordHash,
      role: input.role,
      accountStatus: "ACTIVE",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      createdAt: true,
    },
  });

  return { ok: true as const, user };
}

export async function adminUpdateUser(
  actingAdminId: string,
  input: AdminUpdateUserInput
) {
  if (input.userId === actingAdminId) {
    if (input.accountStatus === "DEACTIVATED") {
      return {
        ok: false as const,
        error: "You cannot deactivate your own account.",
      };
    }
    if (input.role !== "ADMIN") {
      return {
        ok: false as const,
        error: "You cannot remove your own Administrator role.",
      };
    }
  }

  const existing = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { id: true, email: true },
  });

  if (!existing) {
    return { ok: false as const, error: "User not found." };
  }

  const normalizedEmail = input.email.toLowerCase();
  if (normalizedEmail !== existing.email) {
    const conflict = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (conflict) {
      return {
        ok: false as const,
        error: "A user with this email already exists.",
      };
    }
  }

  const user = await prisma.user.update({
    where: { id: input.userId },
    data: {
      name: input.name,
      email: normalizedEmail,
      role: input.role,
      accountStatus: input.accountStatus,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
    },
  });

  return { ok: true as const, user };
}

export async function adminDeleteUser(actingAdminId: string, userId: string) {
  if (userId === actingAdminId) {
    return {
      ok: false as const,
      error: "You cannot delete your own account.",
    };
  }

  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      _count: {
        select: {
          createdProjects: true,
          submittedBugs: true,
          statusChanges: true,
        },
      },
    },
  });

  if (!existing) {
    return { ok: false as const, error: "User not found." };
  }

  if (
    existing._count.createdProjects > 0 ||
    existing._count.submittedBugs > 0 ||
    existing._count.statusChanges > 0
  ) {
    return {
      ok: false as const,
      error:
        "Cannot delete a user with existing projects, bug reports, or status history. Deactivate the account instead.",
    };
  }

  await prisma.user.delete({
    where: { id: userId },
  });

  return { ok: true as const };
}
