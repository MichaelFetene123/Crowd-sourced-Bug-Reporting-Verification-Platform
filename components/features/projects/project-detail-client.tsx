"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  CopyIcon,
  Loader2Icon,
  PencilIcon,
} from "lucide-react";
import { toast } from "sonner";
import { ProjectDetailSkeleton } from "@/components/skeletons/project-detail-skeleton";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ProjectMembersCard } from "@/components/features/projects/project-members-card";
import {
  useProjectQuery,
  useUpdateProjectMutation,
  type ProjectDetail,
} from "@/hooks/use-projects";
import type { ProjectStatus, UserRole } from "@/lib/generated/prisma/enums";

export function ProjectDetailClient({
  projectId,
  role,
  initialProject,
}: {
  projectId: string;
  role: UserRole;
  initialProject: NonNullable<ProjectDetail>;
}) {
  const { data: project, isLoading } = useProjectQuery(
    projectId,
    initialProject
  );
  const updateMutation = useUpdateProjectMutation(projectId);

  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(initialProject.name);
  const [applicationName, setApplicationName] = useState(
    initialProject.applicationName
  );
  const [applicationVersion, setApplicationVersion] = useState(
    initialProject.applicationVersion
  );
  const [description, setDescription] = useState(initialProject.description);
  const [status, setStatus] = useState<ProjectStatus>(initialProject.status);

  if (isLoading && !project) {
    return <ProjectDetailSkeleton />;
  }

  if (!project) {
    return null;
  }

  async function handleUpdateSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = await updateMutation.mutateAsync({
      projectId: project!.id,
      name,
      applicationName,
      applicationVersion,
      description,
      status,
    });
    if (result.ok) {
      setEditOpen(false);
    }
  }

  async function copySdkKey() {
    await navigator.clipboard.writeText(project!.sdkKey);
    toast.success("Project SDK key copied.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Link
            href="/projects"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" />
            Back to projects
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {project.name}
            </h1>
            <Badge
              variant={project.status === "ACTIVE" ? "default" : "secondary"}
            >
              {project.status}
            </Badge>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            {project.description}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button asChild size="sm" variant="outline">
              <Link href={`/bug-reports?projectId=${project.id}`}>
                View Bug Reports
              </Link>
            </Button>
            {(role === "TESTER" || role === "ADMIN") &&
              project.status === "ACTIVE" && (
                <Button asChild size="sm">
                  <Link href={`/bug-reports/new?projectId=${project.id}`}>
                    Report Bug
                  </Link>
                </Button>
              )}
          </div>
        </div>

        {role === "ADMIN" && (
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <PencilIcon data-icon="inline-start" />
                Edit project
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit project</DialogTitle>
                <DialogDescription>
                  Update project details, application version, or status.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={handleUpdateSubmit}
                className="flex flex-col gap-4"
              >
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="edit-project-name">
                      Project name
                    </FieldLabel>
                    <Input
                      id="edit-project-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="edit-app-name">
                      Application name
                    </FieldLabel>
                    <Input
                      id="edit-app-name"
                      value={applicationName}
                      onChange={(e) => setApplicationName(e.target.value)}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="edit-app-version">
                      Application version
                    </FieldLabel>
                    <Input
                      id="edit-app-version"
                      value={applicationVersion}
                      onChange={(e) => setApplicationVersion(e.target.value)}
                      required
                      disabled={updateMutation.isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="edit-project-status">
                      Status
                    </FieldLabel>
                    <Select
                      value={status}
                      onValueChange={(value) =>
                        setStatus(value as ProjectStatus)
                      }
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="edit-project-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="ARCHIVED">Archived</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="edit-project-desc">
                      Description
                    </FieldLabel>
                    <Textarea
                      id="edit-project-desc"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                      disabled={updateMutation.isPending}
                    />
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
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Application</CardDescription>
            <CardTitle className="text-lg">
              {project.applicationName} (v{project.applicationVersion})
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Members</CardDescription>
            <CardTitle className="text-lg">{project._count.members}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Bug Reports</CardDescription>
            <CardTitle className="text-lg">
              {project._count.bugReports}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Target App JavaScript SDK Integration
          </CardTitle>
          <CardDescription>
            Embed this snippet in the target web application to capture client
            errors and send them to a bug report using{" "}
            <code>BugVerify.sendToBug(&quot;BUG-0001&quot;)</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <code className="rounded-md bg-muted px-3 py-1.5 font-mono text-sm">
              {project.sdkKey}
            </code>
            <Button variant="outline" size="sm" onClick={copySdkKey}>
              <CopyIcon data-icon="inline-start" />
              Copy key
            </Button>
          </div>
          <pre className="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs">
            {`<script src="/sdk/bugverify.js"></script>\n<script>\n  BugVerify.init({ sdkKey: "${project.sdkKey}" });\n</script>`}
          </pre>
        </CardContent>
      </Card>

      <ProjectMembersCard projectId={project.id} role={role} />
    </div>
  );
}
