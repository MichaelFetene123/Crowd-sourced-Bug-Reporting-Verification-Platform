import { z } from "zod";

export const projectStatusSchema = z.enum(["ACTIVE", "ARCHIVED"]);

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(120, "Project name must be at most 120 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000, "Description must be at most 2000 characters."),
  applicationName: z
    .string()
    .trim()
    .min(2, "Application name must be at least 2 characters.")
    .max(120, "Application name must be at most 120 characters."),
  applicationVersion: z
    .string()
    .trim()
    .min(1, "Application version is required.")
    .max(50, "Application version must be at most 50 characters."),
});

export const updateProjectSchema = createProjectSchema.extend({
  projectId: z.string().uuid("Invalid project ID."),
  status: projectStatusSchema,
});

export const archiveProjectSchema = z.object({
  projectId: z.string().uuid("Invalid project ID."),
  status: projectStatusSchema,
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ArchiveProjectInput = z.infer<typeof archiveProjectSchema>;
