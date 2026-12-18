import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getActiveSessionUser } from "@/server/permissions/rbac";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }

  return <AppShell user={user}>{children}</AppShell>;
}
