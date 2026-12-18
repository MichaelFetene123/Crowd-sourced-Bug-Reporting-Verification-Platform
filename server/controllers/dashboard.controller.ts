import type { UserRole } from "@/lib/generated/prisma/enums";
import { getDashboardSummaryCached } from "@/server/services/dashboard.service";

export const dashboardController = {
  async getSummary(userId: string, role: UserRole) {
    return getDashboardSummaryCached(userId, role);
  },
};
