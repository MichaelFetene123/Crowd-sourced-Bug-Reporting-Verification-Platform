import { prisma } from "@/lib/db/prisma";
import { storeEvidenceFile } from "@/lib/storage/evidence-storage";
import type {
  EnvironmentInput,
  SdkLogEntry,
} from "@/lib/validations/evidence";

const SENSITIVE_PATTERN =
  /(password|token|authorization|secret|api_key|apikey|cookie)\s*[:=]\s*["']?[^"'\s,}]+/gi;

export function redactSensitiveText(input: string): string {
  return input.replace(SENSITIVE_PATTERN, "$1=[REDACTED]");
}

export async function saveEnvironmentForBugReport(
  bugReportId: string,
  env: EnvironmentInput
) {
  return prisma.environment.upsert({
    where: { bugReportId },
    update: {
      browser: env.browser,
      operatingSystem: env.operatingSystem,
      deviceType: env.deviceType,
      screenResolution: env.screenResolution,
      pageUrl: env.pageUrl,
      applicationVersion: env.applicationVersion,
      capturedAt: new Date(),
    },
    create: {
      bugReportId,
      browser: env.browser,
      operatingSystem: env.operatingSystem,
      deviceType: env.deviceType,
      screenResolution: env.screenResolution,
      pageUrl: env.pageUrl,
      applicationVersion: env.applicationVersion,
    },
  });
}

export async function storeConsoleLogsEvidence(
  bugReportId: string,
  rawLogs: string
) {
  const redacted = redactSensitiveText(rawLogs).trim();
  let isJson = false;
  try {
    JSON.parse(redacted);
    isJson = true;
  } catch {
    isJson = false;
  }

  const ext = isJson ? "json" : "txt";
  const mimeType = isJson ? "application/json" : "text/plain";
  const file = new File([redacted], `console-logs-${Date.now()}.${ext}`, {
    type: mimeType,
  });

  const stored = await storeEvidenceFile({ bugReportId, file });

  return prisma.evidence.create({
    data: {
      bugReportId,
      type: "CONSOLE_LOG",
      fileUrl: stored.storageKey,
      fileName: stored.fileName,
      mimeType: stored.mimeType,
      fileSize: stored.fileSize,
    },
  });
}

export async function ingestSdkLogsByCode(params: {
  sdkKey: string;
  bugCode: string;
  logs: SdkLogEntry[];
}) {
  const project = await prisma.project.findUnique({
    where: { sdkKey: params.sdkKey },
    select: { id: true, status: true },
  });

  if (!project || project.status !== "ACTIVE") {
    return { ok: false as const, error: "Invalid or inactive SDK key." };
  }

  const bugReport = await prisma.bugReport.findFirst({
    where: {
      projectId: project.id,
      bugCode: params.bugCode.toUpperCase(),
    },
    select: { id: true },
  });

  if (!bugReport) {
    return {
      ok: false as const,
      error: "Bug report code not found for this project.",
    };
  }

  const serialized = JSON.stringify(params.logs, null, 2);
  const evidence = await storeConsoleLogsEvidence(bugReport.id, serialized);
  return {
    ok: true as const,
    evidenceId: evidence.id,
    bugReportId: bugReport.id,
  };
}
