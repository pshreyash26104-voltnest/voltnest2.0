import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";
import { docSchema } from "@/lib/validation";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const url = new URL(request.url);
  const download = url.searchParams.get("download") === "1";

  const db = await getDatabase();
  const doc = await db.getDocBySlug(slug, false);

  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  if (download) {
    const content = [
      "================================================================",
      "VOLT NEST — BEYOND ORDINARY LIVING.",
      `DOCUMENT: ${doc.title}`,
      `CATEGORY: ${doc.category} | REVISION: ${doc.version}`,
      `UPDATED:  ${doc.updated_at}`,
      "================================================================",
      "",
      doc.summary,
      "",
      doc.content_markdown,
      "",
      "---",
      "Published from VoltNest Verified Documentation Library.",
    ].join("\n");

    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="voltnest-${slug}.txt"`,
      },
    });
  }

  return NextResponse.json({ doc });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { slug } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = docSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const db = await getDatabase();
  const updated = await db.updateDoc(slug, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "UPDATE_DOC",
    targetType: "documentation",
    targetId: slug,
  });

  return NextResponse.json({ doc: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { slug } = await context.params;
  const db = await getDatabase();
  const deleted = await db.deleteDoc(slug);
  if (!deleted) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "DELETE_DOC",
    targetType: "documentation",
    targetId: slug,
  });

  return NextResponse.json({ ok: true });
}
