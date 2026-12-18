"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createBugReportAction,
  getBugReportByIdAction,
  getBugReportsAction,
} from "@/server/controllers/bug-reports.controller";
import { QUERY_KEYS } from "@/components/cache-keys";
import type { BugReportFilterInput } from "@/lib/validations/bug-reports";

export type BugReportListItem = Awaited<
  ReturnType<typeof getBugReportsAction>
>[number];
export type BugReportDetail = Awaited<
  ReturnType<typeof getBugReportByIdAction>
>;

export function useBugReportsQuery(
  filters?: BugReportFilterInput,
  initialData?: BugReportListItem[]
) {
  return useQuery({
    queryKey: QUERY_KEYS.bugReports(filters),
    queryFn: () => getBugReportsAction(filters),
    initialData,
    refetchOnWindowFocus: true,
  });
}

export function useBugReportQuery(
  bugReportId: string,
  initialData?: BugReportDetail
) {
  return useQuery({
    queryKey: QUERY_KEYS.bugReport(bugReportId),
    queryFn: () => getBugReportByIdAction(bugReportId),
    initialData,
    refetchOnWindowFocus: true,
  });
}

export function useCreateBugReportMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => createBugReportAction(formData),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Bug report ${result.data?.bugCode ?? ""} submitted.`);
      queryClient.invalidateQueries({ queryKey: ["bug-reports"] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
    },
    onError: () => {
      toast.error("Failed to submit bug report.");
    },
  });
}
