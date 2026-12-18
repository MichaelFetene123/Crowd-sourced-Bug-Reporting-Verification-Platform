import { describe, expect, it } from "bun:test";
import { loginSchema, registerSchema } from "../lib/validations/auth";
import { createBugReportSchema } from "../lib/validations/bug-reports";
import { sdkLogsPayloadSchema } from "../lib/validations/evidence";
import { createProjectSchema } from "../lib/validations/projects";

describe("Validation Schemas", () => {
  it("validates login credentials", () => {
    expect(
      loginSchema.safeParse({
        email: "tester@bugverify.dev",
        password: "Password123!",
      }).success
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        email: "not-an-email",
        password: "",
      }).success
    ).toBe(false);
  });

  it("enforces matching passwords on registration", () => {
    expect(
      registerSchema.safeParse({
        name: "Alex Tester",
        email: "alex@example.com",
        password: "Password123!",
        confirmPassword: "DifferentPassword!",
      }).success
    ).toBe(false);
  });

  it("validates bug report creation fields", () => {
    expect(
      createBugReportSchema.safeParse({
        projectId: "550e8400-e29b-41d4-a716-446655440000",
        title: "Checkout button disabled",
        description: "Submit button stays disabled after entering valid email.",
        stepsToReproduce: "1. Go to checkout\n2. Enter email\n3. Blur",
        expectedResult: "Button becomes enabled",
        actualResult: "Button remains disabled",
        severity: "HIGH",
      }).success
    ).toBe(true);

    expect(
      createBugReportSchema.safeParse({
        projectId: "invalid-uuid",
        title: "Hi",
        description: "short",
        stepsToReproduce: "short",
        expectedResult: "ok",
        actualResult: "no",
        severity: "UNKNOWN",
      }).success
    ).toBe(false);
  });

  it("validates project creation and SDK log payloads", () => {
    expect(
      createProjectSchema.safeParse({
        name: "Portal Beta",
        description: "Testing customer portal workflows.",
        applicationName: "Customer Portal",
        applicationVersion: "1.0.0",
      }).success
    ).toBe(true);

    expect(
      sdkLogsPayloadSchema.safeParse({
        sdkKey: "550e8400-e29b-41d4-a716-446655440000",
        bugCode: "BUG-0001",
        logs: [
          {
            level: "error",
            message: "TypeError: Cannot read properties of undefined",
            timestamp: new Date().toISOString(),
          },
        ],
      }).success
    ).toBe(true);
  });
});
