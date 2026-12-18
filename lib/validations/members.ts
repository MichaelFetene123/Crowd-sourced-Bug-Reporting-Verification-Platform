import { z } from "zod";

export const addProjectMemberSchema = z.object({
  projectId: z.string().uuid("Invalid project ID."),
  userId: z.string().uuid("Invalid user ID."),
});

export const removeProjectMemberSchema = z.object({
  projectId: z.string().uuid("Invalid project ID."),
  userId: z.string().uuid("Invalid user ID."),
});

export const joinProjectSchema = z.object({
  projectId: z.string().uuid("Invalid project ID."),
});

export type AddProjectMemberInput = z.infer<typeof addProjectMemberSchema>;
export type RemoveProjectMemberInput = z.infer<typeof removeProjectMemberSchema>;
export type JoinProjectInput = z.infer<typeof joinProjectSchema>;
