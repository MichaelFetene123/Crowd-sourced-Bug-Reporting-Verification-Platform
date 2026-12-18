import { describe, expect, it } from "bun:test";
import {
  inferEvidenceType,
  validateEvidenceFile,
} from "../lib/storage/evidence-storage";
import { redactSensitiveText } from "../server/services/evidence.service";

describe("Evidence Storage & Log Redaction", () => {
  it("infers evidence types from MIME types", () => {
    expect(inferEvidenceType("image/png")).toBe("SCREENSHOT");
    expect(inferEvidenceType("video/webm")).toBe("VIDEO");
    expect(inferEvidenceType("application/pdf")).toBe("ATTACHMENT");
  });

  it("rejects unsupported MIME types and empty files", () => {
    const emptyFile = new File([], "empty.png", { type: "image/png" });
    expect(validateEvidenceFile(emptyFile)).toContain("empty");

    const exeFile = new File(["MZ"], "malware.exe", {
      type: "application/x-msdownload",
    });
    expect(validateEvidenceFile(exeFile)).toContain("unsupported type");

    const validPng = new File(["png-bytes"], "screenshot.png", {
      type: "image/png",
    });
    expect(validateEvidenceFile(validPng)).toBeNull();
  });

  it("redacts sensitive credentials from console logs", () => {
    const raw =
      'Auth failed with token="secret_jwt_123" and password=mySecretPass';
    const redacted = redactSensitiveText(raw);
    expect(redacted).not.toContain("secret_jwt_123");
    expect(redacted).not.toContain("mySecretPass");
    expect(redacted).toContain("[REDACTED]");
  });
});
