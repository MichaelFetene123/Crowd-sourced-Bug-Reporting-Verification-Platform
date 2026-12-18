import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
  updateProfileSchema,
} from "@/lib/validations/users";
import {
  adminCreateUser,
  adminUpdateUser,
  getUserProfileCached,
  listUsersCached,
  updateUserProfile,
} from "@/server/services/users.service";

export const usersController = {
  async listUsers() {
    return listUsersCached();
  },

  async getProfile(userId: string) {
    return getUserProfileCached(userId);
  },

  async updateProfile(userId: string, input: unknown) {
    const parsed = updateProfileSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    return updateUserProfile(userId, parsed.data);
  },

  async adminCreateUser(input: unknown) {
    const parsed = adminCreateUserSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    return adminCreateUser(parsed.data);
  },

  async adminUpdateUser(adminId: string, input: unknown) {
    const parsed = adminUpdateUserSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    return adminUpdateUser(adminId, parsed.data);
  },
};
