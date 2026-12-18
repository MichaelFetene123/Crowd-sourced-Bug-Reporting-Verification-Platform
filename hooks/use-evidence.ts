"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { attachConsoleLogsAction } from "@/server/controllers/evidence.controller";
import { QUERY_KEYS } from "@/components/cache-keys";

export function useAttachConsoleLogsMutation(bugReportId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (logsJson: string) =>
      attachConsoleLogsAction({ bugReportId, logsJson }),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Console logs attached to bug report.");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.bugReport(bugReportId),
      });
    },
    onError: () => {
      toast.error("Failed to attach console logs.");
    },
  });
}
