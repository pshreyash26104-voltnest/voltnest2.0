import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";

const updateEnquirySchema = z.object({
  status: z.enum(["new", "in_review", "responded", "closed"]),
  admin_notes: z.string().max(2000).optional().nullable(),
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
  const enquiryId = Number(id);
  if (!Number.isInteger(enquiryId)) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const db = await getDatabase();
  const updated = await db.updateEnquiryStatus(
    enquiryId,
    parsed.data.status,
    parsed.data.admin_notes ?? null
  );

  if (!updated) {
    return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "UPDATE_ENQUIRY_STATUS",
    targetType: "enquiry",
    targetId: enquiryId,
    details: { status: parsed.data.status },
  });

  return NextResponse.json({ enquiry: updated });
}
