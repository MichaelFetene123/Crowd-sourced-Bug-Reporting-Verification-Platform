import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { ProjectDetailSkeleton } from "@/components/skeletons/project-detail-skeleton";
import { ProjectDetailClient } from "@/components/features/projects/project-detail-client";
import { getProjectByIdAction } from "@/server/controllers/projects.controller";
import { getActiveSessionUser } from "@/server/permissions/rbac";

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([params, getActiveSessionUser()]);
  if (!user) {
    redirect("/login");
  }

  const project = await getProjectByIdAction(id);
  if (!project) {
    notFound();
  }

  return (
    <ProjectDetailClient
      projectId={id}
      role={user.role}
      initialProject={project}
    />
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
