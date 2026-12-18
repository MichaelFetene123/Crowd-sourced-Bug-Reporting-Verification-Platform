import { NextResponse } from "next/server";
import { readEvidenceResource } from "@/lib/storage/evidence-storage";
import {
  canAccessProject,
  getActiveSessionUser,
} from "@/server/permissions/rbac";
import { getEvidenceRecord } from "@/server/services/bug-reports.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getActiveSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const evidence = await getEvidenceRecord(id);
  if (!evidence) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const allowed = await canAccessProject(
    user.id,
    user.role,
    evidence.bugReport.projectId
  );
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const resource = await readEvidenceResource(evidence.fileUrl);
  if (!resource) {
    return NextResponse.json({ error: "File unavailable" }, { status: 404 });
  }

  if (resource.kind === "redirect") {
    return NextResponse.redirect(resource.url);
  }

  return new NextResponse(new Uint8Array(resource.buffer), {
    headers: {
      "Content-Type": evidence.mimeType,
      "Content-Disposition": `inline; filename="${evidence.fileName}"`,
      "Cache-Control": "private, max-age=300",
    },
  });
}
