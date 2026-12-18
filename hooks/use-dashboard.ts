"use client";

import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/components/cache-keys";
import { getDashboardSummaryAction } from "@/server/controllers/dashboard.controller";

export type DashboardSummary = Awaited<
  ReturnType<typeof getDashboardSummaryAction>
>;

export function useDashboardQuery(initialData?: DashboardSummary) {
  return useQuery({
    queryKey: QUERY_KEYS.dashboard,
    queryFn: () => getDashboardSummaryAction(),
    initialData,
    refetchOnWindowFocus: true,
  });
}
