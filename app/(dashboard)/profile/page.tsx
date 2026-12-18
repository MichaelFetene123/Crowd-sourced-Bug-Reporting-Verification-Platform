import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMyProfileAction } from "@/server/controllers/users.controller";
import { ProfileSkeleton } from "@/components/skeletons/profile-skeleton";
import { ProfileForm } from "@/components/features/users/profile-form";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function ProfileContent() {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }
  const profile = await getMyProfileAction();
  return <ProfileForm userId={user.id} initialProfile={profile} />;
}

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account details and password.
        </p>
      </div>
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
