import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { CACHE_TAGS } from "@/components/cache-keys";
import { evidenceController } from "@/server/controllers/evidence.controller";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await evidenceController.ingestSdkLogs(body);

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    revalidateTag(CACHE_TAGS.bugReport(result.bugReportId), { expire: 0 });
    revalidateTag(CACHE_TAGS.bugReports, { expire: 0 });

    return NextResponse.json(
      { ok: true, evidenceId: result.evidenceId },
      { status: 201, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
