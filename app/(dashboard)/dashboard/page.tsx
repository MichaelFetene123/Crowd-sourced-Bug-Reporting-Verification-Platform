import Link from "next/link";
import { redirect } from "next/navigation";
import { getActiveSessionUser } from "@/server/permissions/rbac";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function DashboardPage() {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome, {user.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {user.email} ({user.role})
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Workspace Overview</CardTitle>
          <CardDescription>
            Navigate to your testing projects, user management, or profile.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/projects">Projects</Link>
          </Button>
          {user.role === "ADMIN" && (
            <Button asChild variant="outline">
              <Link href="/admin/users">Manage Users</Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/profile">Profile</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
