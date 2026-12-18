"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { QUERY_KEYS } from "@/components/cache-keys";
import {
  addCommentAction,
  assignDeveloperAction,
  getAssignableDevelopersAction,
  transitionBugStatusAction,
} from "@/server/controllers/verification.controller";

export function useAssignableDevelopersQuery(
  projectId: string,
  enabled: boolean
) {
  return useQuery({
    queryKey: [QUERY_KEYS.eligibleUsers(projectId), "developers"],
    queryFn: () => getAssignableDevelopersAction(projectId),
    enabled,
  });
}

export function useAssignDeveloperMutation(bugReportId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (developerId: string) =>
      assignDeveloperAction({ bugReportId, developerId }),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Developer assigned.");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.bugReport(bugReportId),
      });
      queryClient.invalidateQueries({ queryKey: ["bug-reports"] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
    },
    onError: () => {
      toast.error("Failed to assign developer.");
    },
  });
}

export function useTransitionBugStatusMutation(bugReportId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transitionBugStatusAction,
    onSuccess: (result, variables) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `Status updated to ${variables.newStatus.replaceAll("_", " ")}.`
      );
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.bugReport(bugReportId),
      });
      queryClient.invalidateQueries({ queryKey: ["bug-reports"] });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
    },
    onError: () => {
      toast.error("Failed to update status.");
    },
  });
}

export function useAddCommentMutation(bugReportId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) =>
      addCommentAction({ bugReportId, content }),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Comment posted.");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.bugReport(bugReportId),
      });
    },
    onError: () => {
      toast.error("Failed to post comment.");
    },
  });
}
