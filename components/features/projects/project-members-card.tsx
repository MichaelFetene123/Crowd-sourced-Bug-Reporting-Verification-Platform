"use client";

import { useState } from "react";
import { Loader2Icon, Trash2Icon, UserPlusIcon } from "lucide-react";
import { MembersSkeleton } from "@/components/skeletons/members-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAddProjectMemberMutation,
  useEligibleUsersQuery,
  useProjectMembersQuery,
  useRemoveProjectMemberMutation,
} from "@/hooks/use-members";
import type { UserRole } from "@/lib/generated/prisma/enums";

export function ProjectMembersCard({
  projectId,
  role,
}: {
  projectId: string;
  role: UserRole;
}) {
  const { data: members = [], isLoading } = useProjectMembersQuery(projectId);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");

  const { data: eligibleUsers = [], isLoading: loadingEligible } =
    useEligibleUsersQuery(projectId, role === "ADMIN" && addOpen);

  const addMutation = useAddProjectMemberMutation(projectId);
  const removeMutation = useRemoveProjectMemberMutation(projectId);

  if (isLoading) {
    return <MembersSkeleton />;
  }

  async function handleAddSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedUserId) return;
    const result = await addMutation.mutateAsync({
      projectId,
      userId: selectedUserId,
    });
    if (result.ok) {
      setSelectedUserId("");
      setAddOpen(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle className="text-base">Project Members</CardTitle>
          <CardDescription>
            Testers and developers with access to this testing project.
          </CardDescription>
        </div>

        {role === "ADMIN" && (
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <UserPlusIcon data-icon="inline-start" />
                Add member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add project member</DialogTitle>
                <DialogDescription>
                  Select an active Beta Tester or Developer to grant project
                  access.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="select-member">User</FieldLabel>
                    <Select
                      value={selectedUserId}
                      onValueChange={setSelectedUserId}
                      disabled={loadingEligible || addMutation.isPending}
                    >
                      <SelectTrigger id="select-member">
                        <SelectValue
                          placeholder={
                            loadingEligible
                              ? "Loading users..."
                              : "Select a user"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {eligibleUsers.length === 0 ? (
                            <SelectItem value="none" disabled>
                              No eligible users available
                            </SelectItem>
                          ) : (
                            eligibleUsers.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name} ({user.role}) — {user.email}
                              </SelectItem>
                            ))
                          )}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={
                      !selectedUserId ||
                      selectedUserId === "none" ||
                      addMutation.isPending
                    }
                  >
                    {addMutation.isPending && (
                      <Loader2Icon
                        className="animate-spin"
                        data-icon="inline-start"
                      />
                    )}
                    Add to project
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>

      <CardContent>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No members have been assigned to this project yet.
          </p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  {role === "ADMIN" && (
                    <TableHead className="text-right">Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">
                      {member.user.name}
                    </TableCell>
                    <TableCell>{member.user.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{member.user.role}</Badge>
                    </TableCell>
                    {role === "ADMIN" && (
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          disabled={removeMutation.isPending}
                          onClick={() =>
                            removeMutation.mutate({
                              projectId,
                              userId: member.user.id,
                            })
                          }
                        >
                          <Trash2Icon data-icon="inline-start" />
                          Remove
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
