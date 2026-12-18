import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BugIcon, ShieldCheckIcon, VideoIcon, TerminalIcon } from "lucide-react";
import { getActiveSessionUser } from "@/server/permissions/rbac";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function AuthRedirectIfSignedIn() {
  const user = await getActiveSessionUser();
  if (user) {
    redirect("/dashboard");
  }
  return null;
}

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-10 px-4 py-16">
      <Suspense fallback={null}>
        <AuthRedirectIfSignedIn />
      </Suspense>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-primary">
          <BugIcon className="size-6" />
          <span className="font-semibold tracking-tight">BugVerify</span>
        </div>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight">
          Crowdsourced Bug Reporting &amp; Verification Platform
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          Submit structured bug reports with automated screen recordings,
          console error logs, and environment metadata — then track investigation
          and fix verification in one place.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild>
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/register">Register as Beta Tester</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <VideoIcon className="mb-2 size-5 text-primary" />
            <CardTitle className="text-base">Screen Recording</CardTitle>
            <CardDescription>
              Capture browser screen recordings with explicit tester permission
              via MediaRecorder.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <TerminalIcon className="mb-2 size-5 text-primary" />
            <CardTitle className="text-base">SDK Error Logs</CardTitle>
            <CardDescription>
              Collect client-side JavaScript errors and console logs from the
              application under test.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <ShieldCheckIcon className="mb-2 size-5 text-primary" />
            <CardTitle className="text-base">Verified Lifecycle</CardTitle>
            <CardDescription>
              Role-gated status transitions from submission to developer fix and
              tester verification.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </main>
  );
}
