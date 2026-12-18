import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { registerTesterUser } from "@/server/services/auth.service";

export const authController = {
  async login(input: unknown) {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please enter a valid email and password.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    try {
      await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
      });
      return { ok: true as const };
    } catch (error) {
      if (error instanceof AuthError) {
        return {
          ok: false as const,
          error: "Invalid email or password, or your account is deactivated.",
        };
      }
      throw error;
    }
  },

  async register(input: unknown) {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const result = await registerTesterUser(parsed.data);
    if (!result.ok) {
      return { ok: false as const, error: result.error };
    }

    return { ok: true as const };
  },

  async logout() {
    await signOut({ redirectTo: "/login" });
  },
};
