import { z } from "zod";

export const userRoleSchema = z.enum(["ADMIN", "TESTER", "DEVELOPER"]);
export const accountStatusSchema = z.enum(["ACTIVE", "DEACTIVATED"]);

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(80, "Name must be at most 80 characters."),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && data.newPassword.length > 0) {
        return Boolean(data.currentPassword && data.currentPassword.length > 0);
      }
      return true;
    },
    {
      message: "Current password is required to set a new password.",
      path: ["currentPassword"],
    }
  )
  .refine(
    (data) => {
      if (data.newPassword && data.newPassword.length > 0) {
        return data.newPassword.length >= 8 && data.newPassword.length <= 100;
      }
      return true;
    },
    {
      message: "New password must be between 8 and 100 characters.",
      path: ["newPassword"],
    }
  );

export const adminCreateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be at most 80 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password must be at most 100 characters."),
  role: userRoleSchema,
});

export const adminUpdateUserSchema = z.object({
  userId: z.string().uuid("Invalid user ID."),
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be at most 80 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  role: userRoleSchema,
  accountStatus: accountStatusSchema,
});

export const adminDeleteUserSchema = z.object({
  userId: z.string().uuid("Invalid user ID."),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
export type AdminUpdateUserInput = z.infer<typeof adminUpdateUserSchema>;
export type AdminDeleteUserInput = z.infer<typeof adminDeleteUserSchema>;
