"use client";

import { useState } from "react";
import {
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  ShieldAlertIcon,
  Trash2Icon,
} from "lucide-react";
import { UsersSkeleton } from "@/components/skeletons/users-skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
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
  useAdminCreateUserMutation,
  useAdminDeleteUserMutation,
  useAdminUpdateUserMutation,
  useUsersQuery,
  type UserListItem,
} from "@/hooks/use-users";
import type { AccountStatus, UserRole } from "@/lib/generated/prisma/enums";

export function AdminUsersClient({
  currentAdminId,
  initialUsers,
}: {
  currentAdminId: string;
  initialUsers: UserListItem[];
}) {
  const { data: users = [], isLoading } = useUsersQuery(initialUsers);
  const createMutation = useAdminCreateUserMutation();
  const updateMutation = useAdminUpdateUserMutation();
  const deleteMutation = useAdminDeleteUserMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createRole, setCreateRole] = useState<UserRole>("TESTER");

  const [editingUser, setEditingUser] = useState<UserListItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<UserRole>("TESTER");
  const [editStatus, setEditStatus] = useState<AccountStatus>("ACTIVE");
  const [confirmAdminAction, setConfirmAdminAction] = useState<
    "create" | "edit" | null
  >(null);
  const [deletingUser, setDeletingUser] = useState<UserListItem | null>(null);

  function openEditDialog(user: UserListItem) {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
    setEditStatus(user.accountStatus);
  }

  async function executeCreateUser() {
    const result = await createMutation.mutateAsync({
      name: createName,
      email: createEmail,
      password: createPassword,
      role: createRole,
    });
    if (result.ok) {
      setConfirmAdminAction(null);
      setCreateOpen(false);
      setCreateName("");
      setCreateEmail("");
      setCreatePassword("");
      setCreateRole("TESTER");
    }
  }

  async function handleCreateSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (createRole === "ADMIN") {
      setConfirmAdminAction("create");
      return;
    }
    await executeCreateUser();
  }

  async function executeEditUser() {
    if (!editingUser) return;
    const result = await updateMutation.mutateAsync({
      userId: editingUser.id,
      name: editName,
      email: editEmail,
      role: editRole,
      accountStatus: editStatus,
    });
    if (result.ok) {
      setConfirmAdminAction(null);
      setEditingUser(null);
    }
  }

  async function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingUser) return;
    const isPromotingToAdmin =
      editingUser.role !== "ADMIN" && editRole === "ADMIN";
    if (isPromotingToAdmin) {
      setConfirmAdminAction("edit");
      return;
    }
    await executeEditUser();
  }

  if (isLoading && users.length === 0) {
    return <UsersSkeleton />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {users.length} registered user{users.length === 1 ? "" : "s"}
        </p>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusIcon data-icon="inline-start" />
              New user
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create user account</DialogTitle>
              <DialogDescription>
                Create an Administrator, Developer, or Beta Tester account.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="new-user-name">Full name</FieldLabel>
                  <Input
                    id="new-user-name"
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    required
                    disabled={createMutation.isPending}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="new-user-email">Email</FieldLabel>
                  <Input
                    id="new-user-email"
                    type="email"
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    required
                    disabled={createMutation.isPending}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="new-user-password">
                    Temporary password
                  </FieldLabel>
                  <Input
                    id="new-user-password"
                    type="password"
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    required
                    disabled={createMutation.isPending}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="new-user-role">Role</FieldLabel>
                  <Select
                    value={createRole}
                    onValueChange={(value) => setCreateRole(value as UserRole)}
                    disabled={createMutation.isPending}
                  >
                    <SelectTrigger id="new-user-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="TESTER">Beta Tester</SelectItem>
                        <SelectItem value="DEVELOPER">Developer</SelectItem>
                        <SelectItem value="ADMIN">Administrator</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>
              <DialogFooter>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending && (
                    <Loader2Icon
                      className="animate-spin"
                      data-icon="inline-start"
                    />
                  )}
                  Create user
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Projects</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{user.role}</Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      user.accountStatus === "ACTIVE" ? "default" : "destructive"
                    }
                  >
                    {user.accountStatus}
                  </Badge>
                </TableCell>
                <TableCell>{user._count.projectMembers}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(user)}
                    >
                      <PencilIcon data-icon="inline-start" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${user.name}`}
                      title={
                        user.id === currentAdminId
                          ? "You cannot delete your own account"
                          : "Delete user"
                      }
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-auto disabled:cursor-not-allowed"
                      disabled={user.id === currentAdminId}
                      onClick={() => setDeletingUser(user)}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={Boolean(editingUser)}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit user</DialogTitle>
            <DialogDescription>{editingUser?.email}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="edit-user-name">Full name</FieldLabel>
                <Input
                  id="edit-user-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  disabled={updateMutation.isPending}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-user-email">Email</FieldLabel>
                <Input
                  id="edit-user-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                  disabled={updateMutation.isPending}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-user-role">Role</FieldLabel>
                <Select
                  value={editRole}
                  onValueChange={(value) => setEditRole(value as UserRole)}
                  disabled={
                    updateMutation.isPending ||
                    editingUser?.id === currentAdminId
                  }
                >
                  <SelectTrigger id="edit-user-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="TESTER">Beta Tester</SelectItem>
                      <SelectItem value="DEVELOPER">Developer</SelectItem>
                      <SelectItem value="ADMIN">Administrator</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-user-status">
                  Account status
                </FieldLabel>
                <Select
                  value={editStatus}
                  onValueChange={(value) =>
                    setEditStatus(value as AccountStatus)
                  }
                  disabled={
                    updateMutation.isPending ||
                    editingUser?.id === currentAdminId
                  }
                >
                  <SelectTrigger id="edit-user-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="DEACTIVATED">Deactivated</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending && (
                  <Loader2Icon
                    className="animate-spin"
                    data-icon="inline-start"
                  />
                )}
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(confirmAdminAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAdminAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-destructive">
              <ShieldAlertIcon className="size-5" />
              <AlertDialogTitle>Grant Administrator Role?</AlertDialogTitle>
            </div>
            <AlertDialogDescription>
              {confirmAdminAction === "edit"
                ? `You are about to promote ${editingUser?.name} (${editEmail}) from ${editingUser?.role} to ADMIN. Administrators have full access to manage all users, projects, memberships, and bug assignments.`
                : `You are about to create ${createName} (${createEmail}) with the ADMIN role. Administrators have full access to manage all users, projects, memberships, and bug assignments.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={createMutation.isPending || updateMutation.isPending}
              onClick={() => {
                if (confirmAdminAction === "edit") {
                  void executeEditUser();
                } else {
                  void executeCreateUser();
                }
              }}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2Icon
                  className="animate-spin"
                  data-icon="inline-start"
                />
              )}
              Confirm &amp; Grant Admin
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeletingUser(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user account?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to permanently delete{" "}
              <span className="font-medium text-foreground">
                {deletingUser?.name}
              </span>{" "}
              ({deletingUser?.email}). This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={async (e) => {
                e.preventDefault();
                if (!deletingUser || deleteMutation.isPending) return;
                const result = await deleteMutation.mutateAsync({
                  userId: deletingUser.id,
                });
                if (result.ok) {
                  setDeletingUser(null);
                }
              }}
            >
              {deleteMutation.isPending && (
                <Loader2Icon
                  className="animate-spin"
                  data-icon="inline-start"
                />
              )}
              {deleteMutation.isPending ? "Deleting..." : "Delete user"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
