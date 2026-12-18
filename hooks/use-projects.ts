"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createProjectAction,
  getProjectByIdAction,
  getProjectsAction,
  setProjectStatusAction,
  updateProjectAction,
} from "@/server/controllers/projects.controller";
import { QUERY_KEYS } from "@/components/cache-keys";

export type ProjectListItem = Awaited<
  ReturnType<typeof getProjectsAction>
>[number];
export type ProjectDetail = Awaited<ReturnType<typeof getProjectByIdAction>>;

export function useProjectsQuery(initialData?: ProjectListItem[]) {
  return useQuery({
    queryKey: QUERY_KEYS.projects,
    queryFn: () => getProjectsAction(),
    initialData,
  });
}

export function useProjectQuery(
  projectId: string,
  initialData?: ProjectDetail
) {
  return useQuery({
    queryKey: QUERY_KEYS.project(projectId),
    queryFn: () => getProjectByIdAction(projectId),
    initialData,
  });
}

export function useCreateProjectMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProjectAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Project created.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
    },
    onError: () => {
      toast.error("Failed to create project.");
    },
  });
}

export function useUpdateProjectMutation(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProjectAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Project updated.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.project(projectId) });
    },
    onError: () => {
      toast.error("Failed to update project.");
    },
  });
}

export function useSetProjectStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setProjectStatusAction,
    onSuccess: (result, variables) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(
        variables.status === "ARCHIVED"
          ? "Project archived."
          : "Project restored."
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.project(variables.projectId),
      });
    },
    onError: () => {
      toast.error("Failed to update project status.");
    },
  });
}
