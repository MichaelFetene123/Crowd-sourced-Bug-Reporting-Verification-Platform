import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import type { RegisterInput } from "@/lib/validations/auth";

export async function registerTesterUser(input: RegisterInput) {
  const email = input.email.toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return {
      ok: false as const,
      error: "An account with this email already exists.",
    };
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      passwordHash,
      role: "TESTER",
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
