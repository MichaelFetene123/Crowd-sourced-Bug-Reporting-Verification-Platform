"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  EyeIcon,
  FileIcon,
  Loader2Icon,
  MonitorIcon,
  PaperclipIcon,
  Trash2Icon,
} from "lucide-react";
import { SeverityBadge } from "@/components/shared/bug-badges";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { collectBrowserEnvironment } from "@/components/features/evidence/environment-collector";
import { ScreenRecorder } from "@/components/features/evidence/screen-recorder";
import { useCreateBugReportMutation } from "@/hooks/use-bug-reports";
import { useProjectsQuery, type ProjectListItem } from "@/hooks/use-projects";
import type { BugSeverity } from "@/lib/generated/prisma/enums";
import { createBugReportSchema } from "@/lib/validations/bug-reports";
import type { EnvironmentInput } from "@/lib/validations/evidence";

const SERVER_ENV_SNAPSHOT: EnvironmentInput = {
  browser: "Unknown",
  operatingSystem: "Unknown",
  deviceType: "Desktop",
  screenResolution: "Unknown",
  pageUrl: "",
  applicationVersion: "1.0.0",
};

const emptySubscribe = () => () => {};

let cachedClientEnv: EnvironmentInput | null = null;

function getClientEnvSnapshot(): EnvironmentInput {
  if (!cachedClientEnv) {
    cachedClientEnv = collectBrowserEnvironment("1.0.0");
  }
  return cachedClientEnv;
}

function getServerEnvSnapshot(): EnvironmentInput {
  return SERVER_ENV_SNAPSHOT;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function BugReportForm({
  initialProjects,
  initialProjectId,
  embedded = false,
  onCancel,
  onSuccess,
}: {
  initialProjects: ProjectListItem[];
  initialProjectId?: string;
  embedded?: boolean;
  onCancel?: () => void;
  onSuccess?: (id: string) => void;
}) {
  const router = useRouter();
  const { data: projects = [] } = useProjectsQuery(initialProjects);
  const activeProjects = projects.filter((p) => p.status === "ACTIVE");
  const createMutation = useCreateBugReportMutation();

  const defaultProject =
    activeProjects.find((p) => p.id === initialProjectId) ?? activeProjects[0];

  const [projectId, setProjectId] = useState(defaultProject?.id ?? "");
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState<BugSeverity>("MEDIUM");
  const [description, setDescription] = useState("");
  const [stepsToReproduce, setStepsToReproduce] = useState("");
  const [expectedResult, setExpectedResult] = useState("");
  const [actualResult, setActualResult] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const imagePreviews = useMemo(
    () =>
      files
        .map((file, index) => ({ file, index }))
        .filter((item) => item.file.type.startsWith("image/"))
        .map((item) => ({
          ...item,
          url: URL.createObjectURL(item.file),
        })),
    [files]
  );

  useEffect(() => {
    return () => {
      for (const preview of imagePreviews) {
        URL.revokeObjectURL(preview.url);
      }
    };
  }, [imagePreviews]);
  const [consoleLogs, setConsoleLogs] = useState("");
  const detectedEnv = useSyncExternalStore(
    emptySubscribe,
    getClientEnvSnapshot,
    getServerEnvSnapshot
  );
  const [pageUrlOverride, setPageUrlOverride] = useState<string | null>(null);
  const [appVersionOverride, setAppVersionOverride] = useState<string | null>(
    null
  );
  const selectedProject = activeProjects.find((p) => p.id === projectId);
  const environment: EnvironmentInput = {
    ...detectedEnv,
    pageUrl: pageUrlOverride ?? detectedEnv.pageUrl,
    applicationVersion:
      appVersionOverride ??
      selectedProject?.applicationVersion ??
      detectedEnv.applicationVersion,
  };
  const [isReviewing, setIsReviewing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleProjectChange(nextProjectId: string) {
    setProjectId(nextProjectId);
    setAppVersionOverride(null);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length > 0) {
      setFiles((prev) => [...prev, ...selected]);
    }
    e.target.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleReview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);

    const parsed = createBugReportSchema.safeParse({
      projectId,
      title,
      description,
      stepsToReproduce,
      expectedResult,
      actualResult,
      severity,
    });

    if (!parsed.success) {
      const firstError = Object.values(
        parsed.error.flatten().fieldErrors
      ).flat()[0];
      setValidationError(firstError || "Please complete all required fields.");
      return;
    }

    setIsReviewing(true);
  }

  async function handleFinalSubmit() {
    const formData = new FormData();
    formData.set("projectId", projectId);
    formData.set("title", title);
    formData.set("description", description);
    formData.set("stepsToReproduce", stepsToReproduce);
    formData.set("expectedResult", expectedResult);
    formData.set("actualResult", actualResult);
    formData.set("severity", severity);
    formData.set("environment", JSON.stringify(environment));
    if (consoleLogs.trim().length > 0) {
      formData.set("consoleLogs", consoleLogs);
    }
    for (const file of files) {
      formData.append("files", file);
    }

    const result = await createMutation.mutateAsync(formData);
    if (result.ok && result.data?.id) {
      if (onSuccess) {
        onSuccess(result.data.id);
      } else {
        router.push(`/bug-reports/${result.data.id}`);
      }
    }
  }

  if (activeProjects.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">No active projects</CardTitle>
          <CardDescription>
            You must join an active testing project before submitting a bug
            report.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="outline">
            <Link href="/projects">Browse projects</Link>
          </Button>
        </CardFooter>
      </Card>
    );
  }

  if (isReviewing) {
    const reviewBody = (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Project</span>
            <span className="font-medium">{selectedProject?.name}</span>
          </div>
          <SeverityBadge severity={severity} />
        </div>
        <Separator />
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Title</span>
          <p className="font-medium">{title}</p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">Description</span>
          <p className="whitespace-pre-wrap text-sm">{description}</p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">
            Steps to Reproduce
          </span>
          <p className="whitespace-pre-wrap text-sm">{stepsToReproduce}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">
              Expected Result
            </span>
            <p className="whitespace-pre-wrap text-sm">{expectedResult}</p>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Actual Result</span>
            <p className="whitespace-pre-wrap text-sm">{actualResult}</p>
          </div>
        </div>
        <Separator />
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">
            Captured Environment
          </span>
          <p className="text-sm">
            {environment.browser} on {environment.operatingSystem} (
            {environment.deviceType}, {environment.screenResolution}) · v
            {environment.applicationVersion}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            URL: {environment.pageUrl}
          </p>
        </div>
        <Separator />
        <div className="flex flex-col gap-2">
          <span className="text-xs text-muted-foreground">
            Attachments ({files.length})
            {consoleLogs.trim() ? " + Console Logs" : ""}
          </span>
          {files.length === 0 && !consoleLogs.trim() ? (
            <p className="text-sm text-muted-foreground">No files attached.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {files.map((file, idx) => (
                <li
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                >
                  <span className="truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatBytes(file.size)}
                  </span>
                </li>
              ))}
              {consoleLogs.trim() && (
                <li className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                  <span>Console / JS Error Logs</span>
                  <span className="text-xs text-muted-foreground">JSON</span>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>
    );

    const reviewActions = (
      <div className="flex w-full justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={createMutation.isPending}
          onClick={() => setIsReviewing(false)}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Edit report
        </Button>
        <Button
          type="button"
          disabled={createMutation.isPending}
          onClick={handleFinalSubmit}
        >
          {createMutation.isPending ? (
            <Loader2Icon className="animate-spin" data-icon="inline-start" />
          ) : (
            <CheckCircle2Icon data-icon="inline-start" />
          )}
          {createMutation.isPending ? "Submitting..." : "Submit Bug Report"}
        </Button>
      </div>
    );

    if (embedded) {
      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-semibold">
              Review Bug Report Before Submission
            </h3>
            <p className="text-sm text-muted-foreground">
              Confirm the details, environment metadata, and attached evidence
              before submitting.
            </p>
          </div>
          {reviewBody}
          {reviewActions}
        </div>
      );
    }

    return (
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Review Bug Report Before Submission</CardTitle>
          <CardDescription>
            Confirm the details, environment metadata, and attached evidence
            before submitting.
          </CardDescription>
        </CardHeader>
        <CardContent>{reviewBody}</CardContent>
        <CardFooter>{reviewActions}</CardFooter>
      </Card>
    );
  }

  const formFields = (
    <div className="flex flex-col gap-5">
      {validationError && (
        <Alert variant="destructive">
          <AlertDescription>{validationError}</AlertDescription>
        </Alert>
      )}
      <FieldGroup>
        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="bug-project">Project</FieldLabel>
            <Select value={projectId} onValueChange={handleProjectChange}>
              <SelectTrigger id="bug-project">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {activeProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name} (v{project.applicationVersion})
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="bug-severity">Severity</FieldLabel>
            <Select
              value={severity}
              onValueChange={(v) => setSeverity(v as BugSeverity)}
            >
              <SelectTrigger id="bug-severity">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="CRITICAL">Critical</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="bug-title">Title</FieldLabel>
          <Input
            id="bug-title"
            placeholder="Short summary of the defect"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="bug-description">Description</FieldLabel>
          <Textarea
            id="bug-description"
            rows={3}
            placeholder="Describe what happened and its impact..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="bug-steps">Steps to Reproduce</FieldLabel>
          <Textarea
            id="bug-steps"
            rows={4}
            placeholder={"1. Navigate to...\n2. Click...\n3. Observe..."}
            value={stepsToReproduce}
            onChange={(e) => setStepsToReproduce(e.target.value)}
            required
          />
        </Field>

        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="bug-expected">Expected Result</FieldLabel>
            <Textarea
              id="bug-expected"
              rows={3}
              placeholder="What should happen"
              value={expectedResult}
              onChange={(e) => setExpectedResult(e.target.value)}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="bug-actual">Actual Result</FieldLabel>
            <Textarea
              id="bug-actual"
              rows={3}
              placeholder="What actually happened"
              value={actualResult}
              onChange={(e) => setActualResult(e.target.value)}
              required
            />
          </Field>
        </div>

        <ScreenRecorder
          onAttachRecording={(file) => setFiles((prev) => [...prev, file])}
        />

        <Field>
          <FieldLabel htmlFor="bug-files">
            Screenshots &amp; Supporting Files
          </FieldLabel>
          <Input
            id="bug-files"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif,video/webm,video/mp4,application/json,text/plain,application/pdf"
            onChange={handleFileChange}
          />
          <FieldDescription>
            Allowed: PNG, JPEG, WebP, GIF, WebM, MP4, JSON, TXT, PDF (max 25 MB
            each).
          </FieldDescription>
          {imagePreviews.length > 0 && (
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {imagePreviews.map((preview) => (
                <div
                  key={`${preview.file.name}-${preview.index}`}
                  className="flex flex-col gap-1.5 rounded-lg border p-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview.url}
                    alt={preview.file.name}
                    className="h-24 w-full rounded bg-muted/40 object-contain"
                  />
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="truncate">
                      {preview.file.name} ({formatBytes(preview.file.size)})
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => removeFile(preview.index)}
                      aria-label={`Remove ${preview.file.name}`}
                    >
                      <Trash2Icon className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor="bug-console-logs">
            Console / SDK Error Logs (Optional)
          </FieldLabel>
          <Textarea
            id="bug-console-logs"
            rows={3}
            placeholder="Paste exported BugVerify SDK JSON logs or console error output..."
            value={consoleLogs}
            onChange={(e) => setConsoleLogs(e.target.value)}
          />
          <FieldDescription>
            Sensitive tokens and passwords are automatically redacted before
            storage.
          </FieldDescription>
        </Field>

        <div className="flex flex-col gap-3 rounded-lg border p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <MonitorIcon className="size-4 text-muted-foreground" />
            <span>Environment Metadata (Auto-collected)</span>
          </div>
          <div className="grid gap-3 text-xs text-muted-foreground sm:grid-cols-2">
            <span>Browser: {environment.browser}</span>
            <span>OS: {environment.operatingSystem}</span>
            <span>Device: {environment.deviceType}</span>
            <span>Resolution: {environment.screenResolution}</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="env-url">Target Page URL</FieldLabel>
              <Input
                id="env-url"
                value={environment.pageUrl}
                onChange={(e) => setPageUrlOverride(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="env-version">App Version</FieldLabel>
              <Input
                id="env-version"
                value={environment.applicationVersion}
                onChange={(e) => setAppVersionOverride(e.target.value)}
                required
              />
            </Field>
          </div>
        </div>
      </FieldGroup>

      {files.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            <PaperclipIcon className="size-4" />
            Attached files ({files.length})
          </span>
          <ul className="flex flex-col gap-2">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground">
                    ({formatBytes(file.size)})
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => removeFile(idx)}
                  aria-label={`Remove ${file.name}`}
                >
                  <Trash2Icon />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  const formActions = (
    <div className="flex w-full justify-between gap-3">
      {onCancel ? (
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      ) : (
        <Button asChild variant="outline">
          <Link href="/bug-reports">Cancel</Link>
        </Button>
      )}
      <Button type="submit">
        <EyeIcon data-icon="inline-start" />
        Review Report
      </Button>
    </div>
  );

  if (embedded) {
    return (
      <form onSubmit={handleReview} className="flex flex-col gap-6">
        {formFields}
        {formActions}
      </form>
    );
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Bug Report Details</CardTitle>
        <CardDescription>
          Provide clear reproduction steps, capture screen recordings, and
          attach supporting evidence.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleReview} className="flex flex-col gap-6">
        <CardContent>{formFields}</CardContent>
        <CardFooter>{formActions}</CardFooter>
      </form>
    </Card>
  );
}
