import { Badge } from "@/components/ui/badge";
import type { BugSeverity, BugStatus } from "@/lib/generated/prisma/enums";

export function SeverityBadge({ severity }: { severity: BugSeverity }) {
  const variant =
    severity === "CRITICAL" || severity === "HIGH"
      ? "destructive"
      : severity === "MEDIUM"
        ? "default"
        : "secondary";

  return <Badge variant={variant}>{severity}</Badge>;
}

export function StatusBadge({ status }: { status: BugStatus }) {
  const variant =
    status === "VERIFIED" || status === "CLOSED" || status === "FIXED"
      ? "default"
      : status === "REJECTED" || status === "DUPLICATE" || status === "REOPENED"
        ? "destructive"
        : "secondary";

  return <Badge variant={variant}>{status.replaceAll("_", " ")}</Badge>;
}
