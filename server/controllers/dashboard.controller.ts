"use server";

import { requireAuth } from "@/server/permissions/rbac";
import { getDashboardSummaryCached } from "@/server/services/dashboard.service";

export async function getDashboardSummaryAction() {
  const user = await requireAuth();
  return getDashboardSummaryCached(user.id, user.role);
}
