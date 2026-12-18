import { z } from "zod";

export const environmentSchema = z.object({
  browser: z.string().trim().min(1).max(120),
  operatingSystem: z.string().trim().min(1).max(120),
  deviceType: z.string().trim().min(1).max(60),
  screenResolution: z.string().trim().min(1).max(60),
  pageUrl: z.string().trim().min(1).max(2000),
  applicationVersion: z.string().trim().min(1).max(60),
});

export const sdkLogEntrySchema = z.object({
  level: z.enum(["error", "warn", "unhandledrejection"]),
  message: z.string().max(4000),
  stack: z.string().max(8000).optional(),
  url: z.string().max(2000).optional(),
  timestamp: z.string().max(100),
});

export const sdkLogsPayloadSchema = z.object({
  sdkKey: z.string().uuid("Invalid SDK key."),
  bugCode: z.string().trim().min(3).max(40),
  logs: z.array(sdkLogEntrySchema).min(1).max(200),
});

export const attachConsoleLogsSchema = z.object({
  bugReportId: z.string().uuid("Invalid bug report ID."),
  logsJson: z.string().trim().min(2, "Please provide valid JSON or text logs."),
});

export type EnvironmentInput = z.infer<typeof environmentSchema>;
export type SdkLogEntry = z.infer<typeof sdkLogEntrySchema>;
export type SdkLogsPayload = z.infer<typeof sdkLogsPayloadSchema>;
export type AttachConsoleLogsInput = z.infer<typeof attachConsoleLogsSchema>;
