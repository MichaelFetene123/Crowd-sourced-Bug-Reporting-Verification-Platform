import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { EvidenceType } from "@/lib/generated/prisma/enums";

export const MAX_EVIDENCE_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

export const ALLOWED_EVIDENCE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "video/webm",
  "video/mp4",
  "application/json",
  "text/plain",
  "application/pdf",
]);

function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY
  );
}

function getS3Client(): S3Client {
  return new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: Boolean(process.env.S3_ENDPOINT),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID!,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
    },
  });
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

export function inferEvidenceType(mimeType: string): EvidenceType {
  if (mimeType.startsWith("image/")) return "SCREENSHOT";
  if (mimeType.startsWith("video/")) return "VIDEO";
  if (mimeType === "application/json" || mimeType === "text/plain") {
    return "ATTACHMENT";
  }
  return "ATTACHMENT";
}

export function validateEvidenceFile(file: File): string | null {
  if (file.size <= 0) {
    return `File "${file.name}" is empty.`;
  }
  if (file.size > MAX_EVIDENCE_FILE_SIZE) {
    return `File "${file.name}" exceeds the 25 MB size limit.`;
  }
  if (!ALLOWED_EVIDENCE_MIME_TYPES.has(file.type)) {
    return `File "${file.name}" has unsupported type "${file.type || "unknown"}".`;
  }
  return null;
}

export async function storeEvidenceFile(params: {
  bugReportId: string;
  file: File;
}): Promise<{
  storageKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}> {
  const { bugReportId, file } = params;
  const safeName = sanitizeFileName(file.name || "evidence");
  const uniquePrefix = crypto.randomUUID();
  const storageKey = `evidence/${bugReportId}/${uniquePrefix}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: storageKey,
        Body: buffer,
        ContentType: file.type,
      })
    );
    return {
      storageKey: `s3://${storageKey}`,
      fileName: safeName,
      mimeType: file.type,
      fileSize: file.size,
    };
  }

  const localDir = path.join(process.cwd(), "storage", "evidence", bugReportId);
  await mkdir(localDir, { recursive: true });
  const localFileName = `${uniquePrefix}-${safeName}`;
  await writeFile(path.join(localDir, localFileName), buffer);

  return {
    storageKey: `local://evidence/${bugReportId}/${localFileName}`,
    fileName: safeName,
    mimeType: file.type,
    fileSize: file.size,
  };
}

export async function readEvidenceResource(fileUrl: string): Promise<
  | { kind: "redirect"; url: string }
  | { kind: "buffer"; buffer: Buffer }
  | null
> {
  if (fileUrl.startsWith("s3://")) {
    if (!isS3Configured()) return null;
    const key = fileUrl.slice("s3://".length);
    const client = getS3Client();
    const signedUrl = await getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: process.env.S3_BUCKET!,
        Key: key,
      }),
      { expiresIn: 300 }
    );
    return { kind: "redirect", url: signedUrl };
  }

  if (fileUrl.startsWith("local://")) {
    const relPath = fileUrl.slice("local://".length);
    const resolved = path.resolve(process.cwd(), "storage", relPath);
    const storageRoot = path.resolve(process.cwd(), "storage");
    if (!resolved.startsWith(storageRoot)) {
      return null;
    }
    const buffer = await readFile(resolved);
    return { kind: "buffer", buffer };
  }

  return null;
}
