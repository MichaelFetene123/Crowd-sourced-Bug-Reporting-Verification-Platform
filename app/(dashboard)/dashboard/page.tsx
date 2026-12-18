import { redirect } from "next/navigation";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { getActiveSessionUser } from "@/server/permissions/rbac";
import { Badge } from "@/components/ui/badge";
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
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{user.role}</Badge>
          <form action={logoutAction}>
            <Button variant="outline" size="sm" type="submit">
              Sign out
            </Button>
          </form>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Authentication &amp; RBAC Active</CardTitle>
          <CardDescription>
            Your session is verified against PostgreSQL and role-based access
            control is enforced.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild variant="default">
            <Link href="/projects">Projects</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/bug-reports">Bug Reports</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/profile">Profile</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
