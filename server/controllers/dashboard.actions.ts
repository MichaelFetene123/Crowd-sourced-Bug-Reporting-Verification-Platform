"use server";

import { dashboardController } from "@/server/controllers/dashboard.controller";
import { requireAuth } from "@/server/permissions/rbac";

export async function getDashboardSummaryAction() {
  const user = await requireAuth();
  return dashboardController.getSummary(user.id, user.role);
}
