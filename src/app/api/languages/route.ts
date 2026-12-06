import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";

const toggleLangSchema = z.object({
  code: z.string().min(2).max(10),
  is_enabled: z.boolean(),
});

export async function GET() {
  const db = await getDatabase();
  const languages = await db.listLanguages(false);
  return NextResponse.json({ languages });
}

export async function PATCH(request: Request) {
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

  const parsed = toggleLangSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  if (parsed.data.code === "en" && !parsed.data.is_enabled) {
    return NextResponse.json(
      { error: "Default fallback language (en) cannot be disabled." },
      { status: 400 }
    );
  }

  const db = await getDatabase();
  const updated = await db.toggleLanguage(
    parsed.data.code,
    parsed.data.is_enabled
  );

  if (!updated) {
    return NextResponse.json({ error: "Language not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "TOGGLE_LANGUAGE",
    targetType: "language",
    targetId: parsed.data.code,
    details: { is_enabled: parsed.data.is_enabled },
  });

  const languages = await db.listLanguages(false);
  return NextResponse.json({ languages });
}
