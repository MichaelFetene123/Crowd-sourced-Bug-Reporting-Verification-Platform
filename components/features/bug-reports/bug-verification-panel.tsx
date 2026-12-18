"use client";

import { useState } from "react";
import { Loader2Icon, ShieldCheckIcon, UserCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useAssignableDevelopersQuery,
  useAssignDeveloperMutation,
  useTransitionBugStatusMutation,
} from "@/hooks/use-verification";
import type { BugStatus, UserRole } from "@/lib/generated/prisma/enums";

function getAvailableTransitions(params: {
  role: UserRole;
  status: BugStatus;
  isAssignedDeveloper: boolean;
  isReporter: boolean;
}): BugStatus[] {
  const { role, status, isAssignedDeveloper, isReporter } = params;

  if (role === "ADMIN") {
    const map: Record<BugStatus, BugStatus[]> = {
      SUBMITTED: ["UNDER_REVIEW", "ASSIGNED", "REJECTED", "DUPLICATE"],
      UNDER_REVIEW: ["ASSIGNED", "REJECTED", "DUPLICATE"],
      ASSIGNED: ["IN_PROGRESS", "UNDER_REVIEW", "REJECTED", "DUPLICATE"],
      IN_PROGRESS: ["FIXED", "REJECTED", "DUPLICATE"],
      FIXED: ["VERIFIED", "REOPENED", "CLOSED"],
      VERIFIED: ["CLOSED", "REOPENED"],
      CLOSED: ["REOPENED"],
      REJECTED: ["UNDER_REVIEW", "REOPENED"],
      DUPLICATE: ["UNDER_REVIEW", "REOPENED"],
      REOPENED: ["UNDER_REVIEW", "ASSIGNED", "IN_PROGRESS", "REJECTED", "DUPLICATE"],
    };
    return map[status] ?? [];
  }

  if (role === "DEVELOPER" && isAssignedDeveloper) {
    const map: Partial<Record<BugStatus, BugStatus[]>> = {
      ASSIGNED: ["IN_PROGRESS", "FIXED", "REJECTED", "DUPLICATE"],
      IN_PROGRESS: ["FIXED", "REJECTED", "DUPLICATE"],
      REOPENED: ["IN_PROGRESS", "FIXED"],
    };
    return map[status] ?? [];
  }

  if (role === "TESTER" && isReporter) {
    const map: Partial<Record<BugStatus, BugStatus[]>> = {
      FIXED: ["VERIFIED", "REOPENED"],
      VERIFIED: ["CLOSED", "REOPENED"],
    };
    return map[status] ?? [];
  }

  return [];
}

export function BugVerificationPanel({
  bugReportId,
  projectId,
  currentStatus,
  currentDeveloperId,
  testerId,
  userId,
  role,
}: {
  bugReportId: string;
  projectId: string;
  currentStatus: BugStatus;
  currentDeveloperId: string | null;
  testerId: string;
  userId: string;
  role: UserRole;
}) {
  const [selectedDevId, setSelectedDevId] = useState(currentDeveloperId ?? "");
  const [note, setNote] = useState("");

  const { data: developers = [], isLoading: loadingDevs } =
    useAssignableDevelopersQuery(projectId, role === "ADMIN");
  const assignMutation = useAssignDeveloperMutation(bugReportId);
  const transitionMutation = useTransitionBugStatusMutation(bugReportId);

  const availableTransitions = getAvailableTransitions({
    role,
    status: currentStatus,
    isAssignedDeveloper: currentDeveloperId === userId,
    isReporter: testerId === userId,
  });

  if (role !== "ADMIN" && availableTransitions.length === 0) {
    return null;
  }

  async function handleAssign(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedDevId) return;
    await assignMutation.mutateAsync(selectedDevId);
  }

  async function handleTransition(newStatus: BugStatus) {
    const result = await transitionMutation.mutateAsync({
      bugReportId,
      newStatus,
      note: note.trim() || undefined,
    });
    if (result.ok) {
      setNote("");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="size-4 text-primary" />
          <CardTitle className="text-base">
            Investigation, Assignment &amp; Verification
          </CardTitle>
        </div>
        <CardDescription>
          Manage developer assignment and role-authorized status transitions.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {role === "ADMIN" && (
          <form
            onSubmit={handleAssign}
            className="flex flex-wrap items-end gap-3"
          >
            <Field className="min-w-60 flex-1">
              <FieldLabel htmlFor="assign-dev">Assigned Developer</FieldLabel>
              <Select
                value={selectedDevId}
                onValueChange={setSelectedDevId}
                disabled={loadingDevs || assignMutation.isPending}
              >
                <SelectTrigger id="assign-dev">
                  <SelectValue
                    placeholder={
                      loadingDevs ? "Loading developers..." : "Select developer"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {developers.map((dev) => (
                      <SelectItem key={dev.id} value={dev.id}>
                        {dev.name} ({dev.email})
                        {dev.projectMembers.length > 0 ? " · Member" : ""}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Button
              type="submit"
              disabled={!selectedDevId || assignMutation.isPending}
            >
              {assignMutation.isPending ? (
                <Loader2Icon
                  className="animate-spin"
                  data-icon="inline-start"
                />
              ) : (
                <UserCheckIcon data-icon="inline-start" />
              )}
              {currentDeveloperId ? "Reassign" : "Assign"}
            </Button>
          </form>
        )}

        {availableTransitions.length > 0 && (
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="transition-note">
                Investigation / Verification Note (Optional)
              </FieldLabel>
              <Textarea
                id="transition-note"
                rows={2}
                placeholder="Record findings, fix summary, or verification result..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={transitionMutation.isPending}
              />
            </Field>
            <div className="flex flex-wrap gap-2">
              {availableTransitions.map((nextStatus) => (
                <Button
                  key={nextStatus}
                  type="button"
                  variant={
                    nextStatus === "VERIFIED" || nextStatus === "FIXED"
                      ? "default"
                      : nextStatus === "REOPENED" || nextStatus === "REJECTED"
                        ? "destructive"
                        : "outline"
                  }
                  size="sm"
                  disabled={transitionMutation.isPending}
                  onClick={() => handleTransition(nextStatus)}
                >
                  {transitionMutation.isPending &&
                    transitionMutation.variables?.newStatus === nextStatus && (
                      <Loader2Icon
                        className="animate-spin"
                        data-icon="inline-start"
                      />
                    )}
                  Mark as {nextStatus.replaceAll("_", " ")}
                </Button>
              ))}
            </div>
          </FieldGroup>
        )}
      </CardContent>
    </Card>
  );
}
