import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getProjectsAction } from "@/server/controllers/projects.controller";
import { CardGridSkeleton } from "@/components/skeletons/card-grid-skeleton";
import { ProjectsClient } from "@/components/features/projects/projects-client";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function ProjectsContent() {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }

  const projects = await getProjectsAction();
  return <ProjectsClient role={user.role} initialProjects={projects} />;
}

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="text-sm text-muted-foreground">
          Testing projects, target applications, and current release versions.
        </p>
      </div>
      <Suspense fallback={<CardGridSkeleton count={6} />}>
        <ProjectsContent />
      </Suspense>
    </div>
  );
}
