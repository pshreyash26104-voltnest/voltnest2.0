import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";
import { reviewModerationSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const db = await getDatabase();

  if (includeAll) {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const result = await db.listReviews("all");
    return NextResponse.json(result);
  }

  const result = await db.listReviews("public");
  return NextResponse.json(result);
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

  const parsed = reviewModerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const db = await getDatabase();
  const created = await db.createReview({
    author_name: d.author_name,
    location: d.location,
    product_slug: d.product_slug || null,
    rating: d.rating ?? null,
    quote: d.quote,
    status: d.status,
    is_verified: d.is_verified,
  });

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "CREATE_REVIEW",
    targetType: "review",
    targetId: created.id,
    details: { status: d.status, is_verified: d.is_verified },
  });

  return NextResponse.json({ review: created }, { status: 201 });
}
