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

export const STATUS_STYLES: Record<BugStatus, string> = {
  SUBMITTED:
    "border-slate-500/30 bg-slate-500/15 text-slate-700 dark:text-slate-300",
  UNDER_REVIEW:
    "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  ASSIGNED:
    "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-300",
  IN_PROGRESS:
    "border-indigo-500/30 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  FIXED:
    "border-teal-500/30 bg-teal-500/15 text-teal-700 dark:text-teal-300",
  VERIFIED:
    "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  CLOSED:
    "border-zinc-500/30 bg-zinc-500/15 text-zinc-700 dark:text-zinc-400",
  REJECTED:
    "border-red-500/30 bg-red-500/15 text-red-700 dark:text-red-300",
  DUPLICATE:
    "border-purple-500/30 bg-purple-500/15 text-purple-700 dark:text-purple-300",
  REOPENED:
    "border-orange-500/30 bg-orange-500/15 text-orange-700 dark:text-orange-300",
};

export function StatusBadge({ status }: { status: BugStatus }) {
  return (
    <Badge variant="outline" className={STATUS_STYLES[status]}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}
