import Link from "next/link";
import { BugIcon, ShieldCheckIcon, TerminalIcon, VideoIcon } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import CursorRingField from "@/components/originkit/ui/cursor-ring-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-primary"
          >
            <BugIcon className="size-5" />
            <span className="font-semibold tracking-tight text-foreground">
              BugVerify
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Button asChild variant="outline" size="sm">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Register</Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
        >
          <CursorRingField
            background="transparent"
            colors={["#10b981", "#34d399", "#059669"]}
          />
        </div>

        <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-4 py-12 sm:py-16">
          <div className="flex flex-col items-start gap-4">
            <Badge variant="secondary">Beta Testing &amp; QA Platform</Badge>
            <h1 className="max-w-3xl text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
              Crowdsourced Bug Reporting{" "}
              <span className="text-primary">&amp; Verification Platform</span>
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              Submit structured bug reports with automated screen recordings,
              console error logs, and environment metadata — then track
              investigation and fix verification in one place.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-card/85 backdrop-blur-sm">
              <CardHeader>
                <VideoIcon className="mb-2 size-5 text-primary" />
                <CardTitle className="text-base">Screen Recording</CardTitle>
                <CardDescription>
                  Capture browser screen recordings with explicit tester
                  permission via MediaRecorder.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-card/85 backdrop-blur-sm">
              <CardHeader>
                <TerminalIcon className="mb-2 size-5 text-primary" />
                <CardTitle className="text-base">SDK Error Logs</CardTitle>
                <CardDescription>
                  Collect client-side JavaScript errors and console logs from
                  the application under test.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="bg-card/85 backdrop-blur-sm">
              <CardHeader>
                <ShieldCheckIcon className="mb-2 size-5 text-primary" />
                <CardTitle className="text-base">Verified Lifecycle</CardTitle>
                <CardDescription>
                  Role-gated status transitions from submission to developer fix
                  and tester verification.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
