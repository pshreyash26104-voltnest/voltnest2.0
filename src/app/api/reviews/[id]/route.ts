import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";

const patchReviewSchema = z.object({
  status: z.enum(["pending", "approved", "placeholder"]),
  is_verified: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const reviewId = Number(id);
  if (!Number.isInteger(reviewId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = patchReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const db = await getDatabase();
  const updated = await db.moderateReview(
    reviewId,
    parsed.data.status,
    parsed.data.is_verified
  );
  if (!updated) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "MODERATE_REVIEW",
    targetType: "review",
    targetId: reviewId,
    details: { status: parsed.data.status },
  });

  return NextResponse.json({ review: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const reviewId = Number(id);
  const db = await getDatabase();
  const deleted = await db.deleteReview(reviewId);
  if (!deleted) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "DELETE_REVIEW",
    targetType: "review",
    targetId: reviewId,
  });

  return NextResponse.json({ ok: true });
}
