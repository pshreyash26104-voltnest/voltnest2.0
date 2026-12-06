import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";
import { docSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const db = await getDatabase();

  if (includeAll) {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const docs = await db.listDocs(true);
    return NextResponse.json({ docs });
  }

  const docs = await db.listDocs(false);
  return NextResponse.json({ docs });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = docSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const db = await getDatabase();
  const existing = await db.getDocBySlug(parsed.data.slug, true);
  if (existing) {
    return NextResponse.json(
      { error: "Document slug already exists" },
      { status: 409 }
    );
  }

  const created = await db.createDoc(parsed.data);

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "CREATE_DOC",
    targetType: "documentation",
    targetId: created.slug,
  });

  return NextResponse.json({ doc: created }, { status: 201 });
}
