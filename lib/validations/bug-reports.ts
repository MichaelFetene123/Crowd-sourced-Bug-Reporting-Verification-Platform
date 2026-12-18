import { z } from "zod";

export const bugSeveritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export const bugStatusSchema = z.enum([
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "FIXED",
  "VERIFIED",
  "CLOSED",
  "REJECTED",
  "DUPLICATE",
  "REOPENED",
]);

export const createBugReportSchema = z.object({
  projectId: z.string().uuid("Please select a valid project."),
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters.")
    .max(160, "Title must be at most 160 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(5000, "Description must be at most 5000 characters."),
  stepsToReproduce: z
    .string()
    .trim()
    .min(10, "Steps to reproduce must be at least 10 characters.")
    .max(5000, "Steps to reproduce must be at most 5000 characters."),
  expectedResult: z
    .string()
    .trim()
    .min(3, "Expected result must be at least 3 characters.")
    .max(2000, "Expected result must be at most 2000 characters."),
  actualResult: z
    .string()
    .trim()
    .min(3, "Actual result must be at least 3 characters.")
    .max(2000, "Actual result must be at most 2000 characters."),
  severity: bugSeveritySchema,
});

export const bugReportFilterSchema = z.object({
  projectId: z.string().uuid().optional(),
  status: bugStatusSchema.optional(),
  severity: bugSeveritySchema.optional(),
});

export type CreateBugReportInput = z.infer<typeof createBugReportSchema>;
export type BugReportFilterInput = z.infer<typeof bugReportFilterSchema>;
