"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArchiveIcon,
  ArrowRightIcon,
  FolderKanbanIcon,
  Loader2Icon,
  PlusIcon,
  RotateCcwIcon,
  UserPlusIcon,
} from "lucide-react";
import { CardGridSkeleton } from "@/components/skeletons/card-grid-skeleton";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useJoinableProjectsQuery,
  useJoinProjectMutation,
} from "@/hooks/use-members";
import {
  useCreateProjectMutation,
  useProjectsQuery,
  useSetProjectStatusMutation,
  type ProjectListItem,
} from "@/hooks/use-projects";
import type { UserRole } from "@/lib/generated/prisma/enums";

export function ProjectsClient({
  role,
  initialProjects,
}: {
  role: UserRole;
  initialProjects: ProjectListItem[];
}) {
  const { data: projects = [], isLoading } = useProjectsQuery(initialProjects);
  const { data: joinableProjects = [], isLoading: loadingJoinable } =
    useJoinableProjectsQuery(role === "TESTER");

  const createMutation = useCreateProjectMutation();
  const statusMutation = useSetProjectStatusMutation();
  const joinMutation = useJoinProjectMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [applicationName, setApplicationName] = useState("");
  const [applicationVersion, setApplicationVersion] = useState("1.0.0");
  const [description, setDescription] = useState("");

  async function handleCreateSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = await createMutation.mutateAsync({
      name,
      applicationName,
      applicationVersion,
      description,
    });
    if (result.ok) {
      setCreateOpen(false);
      setName("");
      setApplicationName("");
      setApplicationVersion("1.0.0");
      setDescription("");
    }
  }

  if (isLoading && projects.length === 0) {
    return <CardGridSkeleton count={6} />;
  }

  const myProjectsGrid =
    projects.length === 0 ? (
      <Card>
        <CardHeader>
          <FolderKanbanIcon className="mb-2 size-6 text-muted-foreground" />
          <CardTitle className="text-base">No projects yet</CardTitle>
          <CardDescription>
            {role === "ADMIN"
              ? "Create your first testing project to invite testers and developers."
              : role === "TESTER"
                ? "Join an available active project from the Discover tab or ask an administrator to add you."
                : "You have not been added to any testing projects yet."}
          </CardDescription>
        </CardHeader>
      </Card>
    ) : (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Card key={project.id} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{project.name}</CardTitle>
                <Badge
                  variant={
                    project.status === "ACTIVE" ? "default" : "secondary"
                  }
                >
                  {project.status}
                </Badge>
              </div>
              <CardDescription>
                {project.applicationName} · v{project.applicationVersion}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="line-clamp-3 text-sm text-muted-foreground">
                {project.description}
              </p>
              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <span>{project._count.members} members</span>
                <span>{project._count.bugReports} bug reports</span>
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between gap-2">
              {role === "ADMIN" ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      projectId: project.id,
                      status:
                        project.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE",
                    })
                  }
                >
                  {project.status === "ACTIVE" ? (
                    <>
                      <ArchiveIcon data-icon="inline-start" />
                      Archive
                    </>
                  ) : (
                    <>
                      <RotateCcwIcon data-icon="inline-start" />
                      Restore
                    </>
                  )}
                </Button>
              ) : (
                <div />
              )}
              <Button asChild size="sm" variant="outline">
                <Link href={`/projects/${project.id}`}>
                  Open
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {projects.length} project{projects.length === 1 ? "" : "s"} in your
          workspace
        </p>

        {role === "ADMIN" && (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusIcon data-icon="inline-start" />
                New project
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create testing project</DialogTitle>
                <DialogDescription>
                  Define the web application under test and its current version.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={handleCreateSubmit}
                className="flex flex-col gap-4"
              >
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="project-name">Project name</FieldLabel>
                    <Input
                      id="project-name"
                      placeholder="Customer Portal Beta"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      disabled={createMutation.isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="app-name">Application name</FieldLabel>
                    <Input
                      id="app-name"
                      placeholder="Customer Portal"
                      value={applicationName}
                      onChange={(e) => setApplicationName(e.target.value)}
                      required
                      disabled={createMutation.isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="app-version">
                      Current version
                    </FieldLabel>
                    <Input
                      id="app-version"
                      placeholder="1.0.0"
                      value={applicationVersion}
                      onChange={(e) => setApplicationVersion(e.target.value)}
                      required
                      disabled={createMutation.isPending}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="project-desc">Description</FieldLabel>
                    <Textarea
                      id="project-desc"
                      rows={3}
                      placeholder="Scope, testing goals, and target environment..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                      disabled={createMutation.isPending}
                    />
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
                    Create project
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {role === "TESTER" ? (
        <Tabs defaultValue="my-projects">
          <TabsList>
            <TabsTrigger value="my-projects">
              My Projects ({projects.length})
            </TabsTrigger>
            <TabsTrigger value="discover">
              Discover &amp; Join ({joinableProjects.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="my-projects" className="pt-4">
            {myProjectsGrid}
          </TabsContent>
          <TabsContent value="discover" className="pt-4">
            {loadingJoinable ? (
              <CardGridSkeleton count={3} />
            ) : joinableProjects.length === 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    No new projects to join
                  </CardTitle>
                  <CardDescription>
                    You are already a member of all active testing projects.
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {joinableProjects.map((project) => (
                  <Card
                    key={project.id}
                    className="flex flex-col justify-between"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">
                          {project.name}
                        </CardTitle>
                        <Badge>{project.status}</Badge>
                      </div>
                      <CardDescription>
                        {project.applicationName} · v
                        {project.applicationVersion}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="line-clamp-3 text-sm text-muted-foreground">
                        {project.description}
                      </p>
                      <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{project._count.members} members</span>
                        <span>{project._count.bugReports} bug reports</span>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button
                        size="sm"
                        className="w-full"
                        disabled={joinMutation.isPending}
                        onClick={() =>
                          joinMutation.mutate({ projectId: project.id })
                        }
                      >
                        {joinMutation.isPending ? (
                          <Loader2Icon
                            className="animate-spin"
                            data-icon="inline-start"
                          />
                        ) : (
                          <UserPlusIcon data-icon="inline-start" />
                        )}
                        Join project
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      ) : (
        myProjectsGrid
      )}
    </div>
  );
}
