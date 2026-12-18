import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getProjectByIdAction } from "@/server/controllers/projects.controller";
import { ProjectDetailSkeleton } from "@/components/skeletons/project-detail-skeleton";
import { ProjectDetailClient } from "@/components/features/projects/project-detail-client";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function ProjectDetailContent({ projectId }: { projectId: string }) {
  const user = await getActiveSessionUser();
  if (!user) {
    redirect("/login");
  }

  const project = await getProjectByIdAction(projectId);
  if (!project) {
    notFound();
  }

  return (
    <ProjectDetailClient
      projectId={projectId}
      role={user.role}
      initialProject={project}
    />
  );
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent projectId={id} />
    </Suspense>
  );
}
