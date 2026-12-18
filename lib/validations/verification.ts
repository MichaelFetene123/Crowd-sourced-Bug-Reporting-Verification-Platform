import { z } from "zod";
import { bugStatusSchema } from "./bug-reports";

export const assignBugSchema = z.object({
  bugReportId: z.string().uuid("Invalid bug report ID."),
  developerId: z.string().uuid("Please select a valid developer."),
});

export const transitionBugStatusSchema = z.object({
  bugReportId: z.string().uuid("Invalid bug report ID."),
  newStatus: bugStatusSchema,
  note: z.string().trim().max(1000).optional(),
});

export const addCommentSchema = z.object({
  bugReportId: z.string().uuid("Invalid bug report ID."),
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty.")
    .max(3000, "Comment must be at most 3000 characters."),
});

export type AssignBugInput = z.infer<typeof assignBugSchema>;
export type TransitionBugStatusInput = z.infer<
  typeof transitionBugStatusSchema
>;
export type AddCommentInput = z.infer<typeof addCommentSchema>;
