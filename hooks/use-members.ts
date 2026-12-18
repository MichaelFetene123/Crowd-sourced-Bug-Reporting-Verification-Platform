"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  addProjectMemberAction,
  getEligibleUsersAction,
  getJoinableProjectsAction,
  getProjectMembersAction,
  joinProjectAction,
  removeProjectMemberAction,
} from "@/server/controllers/members.controller";
import { QUERY_KEYS } from "@/components/cache-keys";

export type ProjectMemberItem = Awaited<
  ReturnType<typeof getProjectMembersAction>
>[number];
export type EligibleUserItem = Awaited<
  ReturnType<typeof getEligibleUsersAction>
>[number];
export type JoinableProjectItem = Awaited<
  ReturnType<typeof getJoinableProjectsAction>
>[number];

export function useProjectMembersQuery(
  projectId: string,
  initialData?: ProjectMemberItem[]
) {
  return useQuery({
    queryKey: QUERY_KEYS.projectMembers(projectId),
    queryFn: () => getProjectMembersAction(projectId),
    initialData,
  });
}

export function useEligibleUsersQuery(projectId: string, enabled: boolean) {
  return useQuery({
    queryKey: QUERY_KEYS.eligibleUsers(projectId),
    queryFn: () => getEligibleUsersAction(projectId),
    enabled,
  });
}

export function useAddProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addProjectMemberAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Member added to project.");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.projectMembers(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.eligibleUsers(projectId),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.project(projectId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
    },
    onError: () => {
      toast.error("Failed to add member.");
    },
  });
}

export function useRemoveProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeProjectMemberAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Member removed from project.");
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.projectMembers(projectId),
      });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.eligibleUsers(projectId),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.project(projectId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
    },
    onError: () => {
      toast.error("Failed to remove member.");
    },
  });
}

export function useJoinableProjectsQuery(enabled: boolean) {
  return useQuery({
    queryKey: QUERY_KEYS.joinableProjects,
    queryFn: () => getJoinableProjectsAction(),
    enabled,
  });
}

export function useJoinProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: joinProjectAction,
    onSuccess: (result, variables) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Joined project successfully.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.joinableProjects });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.project(variables.projectId),
      });
    },
    onError: () => {
      toast.error("Failed to join project.");
    },
  });
}
