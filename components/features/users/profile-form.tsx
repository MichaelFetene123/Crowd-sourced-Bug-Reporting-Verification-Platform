"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon, Loader2Icon, SaveIcon } from "lucide-react";
import { ProfileSkeleton } from "@/components/skeletons/profile-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import {
  useProfileQuery,
  useUpdateProfileMutation,
  type ProfileData,
} from "@/hooks/use-users";

export function ProfileForm({
  userId,
  initialProfile,
}: {
  userId: string;
  initialProfile: ProfileData;
}) {
  const { data: profile, isLoading } = useProfileQuery(userId, initialProfile);
  const updateMutation = useUpdateProfileMutation(userId);

  const [name, setName] = useState(initialProfile?.name ?? "");
  const [email, setEmail] = useState(initialProfile?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  if (isLoading && !profile) {
    return <ProfileSkeleton />;
  }

  if (!profile) {
    return null;
  }

  const isAdmin = profile.role === "ADMIN";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = await updateMutation.mutateAsync({
      name,
      ...(isAdmin ? { email } : {}),
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined,
    });

    if (result.ok) {
      setCurrentPassword("");
      setNewPassword("");
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Account Profile</CardTitle>
          <Badge variant="secondary">{profile.role}</Badge>
        </div>
        <CardDescription>
          Update your display name or change your password.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <CardContent className="flex flex-col gap-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="profile-email">Email</FieldLabel>
              <Input
                id="profile-email"
                type="email"
                value={isAdmin ? email : profile.email}
                onChange={(e) => setEmail(e.target.value)}
                required={isAdmin}
                disabled={!isAdmin || updateMutation.isPending}
              />
              <FieldDescription>
                {isAdmin
                  ? "As an administrator, you can update your account email or manage all user emails from Users."
                  : "Email addresses are managed by your administrator."}
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={updateMutation.isPending}
              />
            </Field>
          </FieldGroup>

          <Separator />

          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="current-password">
                Current password
              </FieldLabel>
              <Input
                id="current-password"
                type="password"
                placeholder="Required only if changing password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={updateMutation.isPending}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="new-password">New password</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={updateMutation.isPending}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    size="icon-xs"
                    aria-label={
                      showNewPassword ? "Hide new password" : "Show new password"
                    }
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    disabled={updateMutation.isPending}
                  >
                    {showNewPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? (
              <Loader2Icon className="animate-spin" data-icon="inline-start" />
            ) : (
              <SaveIcon data-icon="inline-start" />
            )}
            {updateMutation.isPending ? "Saving..." : "Save changes"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
