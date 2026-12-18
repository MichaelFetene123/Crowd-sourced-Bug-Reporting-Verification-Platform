"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  adminCreateUserAction,
  adminDeleteUserAction,
  adminUpdateUserAction,
  getMyProfileAction,
  getUsersAction,
  updateProfileAction,
} from "@/server/controllers/users.controller";
import { QUERY_KEYS } from "@/components/cache-keys";

export type UserListItem = Awaited<ReturnType<typeof getUsersAction>>[number];
export type ProfileData = Awaited<ReturnType<typeof getMyProfileAction>>;

export function useUsersQuery(initialData?: UserListItem[]) {
  return useQuery({
    queryKey: QUERY_KEYS.users,
    queryFn: () => getUsersAction(),
    initialData,
  });
}

export function useProfileQuery(userId: string, initialData?: ProfileData) {
  return useQuery({
    queryKey: QUERY_KEYS.profile(userId),
    queryFn: () => getMyProfileAction(),
    initialData,
  });
}

export function useUpdateProfileMutation(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfileAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Profile updated.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.profile(userId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
    },
    onError: () => {
      toast.error("Failed to update profile.");
    },
  });
}

export function useAdminCreateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminCreateUserAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("User created.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
    },
    onError: () => {
      toast.error("Failed to create user.");
    },
  });
}

export function useAdminUpdateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminUpdateUserAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("User updated.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
    },
    onError: () => {
      toast.error("Failed to update user.");
    },
  });
}

export function useAdminDeleteUserMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: adminDeleteUserAction,
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("User deleted.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
      queryClient.invalidateQueries({ queryKey: ["bug-reports"] });
      router.refresh();
    },
    onError: () => {
      toast.error("Failed to delete user.");
    },
  });
}
