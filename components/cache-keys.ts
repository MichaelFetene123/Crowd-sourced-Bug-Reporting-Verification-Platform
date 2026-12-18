export const CACHE_TAGS = {
  users: "users",
  user: (id: string) => `user-${id}`,
  projects: "projects",
  userProjects: (userId: string) => `user-projects-${userId}`,
  project: (id: string) => `project-${id}`,
  projectMembers: (projectId: string) => `project-members-${projectId}`,
  bugReports: "bug-reports",
  userBugReports: (userId: string) => `user-bug-reports-${userId}`,
  bugReport: (id: string) => `bug-report-${id}`,
  notifications: (userId: string) => `notifications-${userId}`,
} as const;

export const QUERY_KEYS = {
  users: ["users"] as const,
  profile: (id: string) => ["profile", id] as const,
  projects: ["projects"] as const,
  joinableProjects: ["projects", "joinable"] as const,
  project: (id: string) => ["projects", id] as const,
  projectMembers: (projectId: string) => ["projects", projectId, "members"] as const,
  eligibleUsers: (projectId: string) =>
    ["projects", projectId, "eligible-users"] as const,
  bugReports: (filters?: { projectId?: string; status?: string; severity?: string }) =>
    ["bug-reports", filters ?? {}] as const,
  bugReport: (id: string) => ["bug-reports", id] as const,
  dashboard: ["dashboard"] as const,
  notifications: ["notifications"] as const,
} as const;
