import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";
import { productSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = await getDatabase();
  const user = await getCurrentUser();
  const includeUnpublished = Boolean(user && user.role === "admin");
  const product = await db.getProductBySlug(slug, includeUnpublished);

  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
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

  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const db = await getDatabase();
  const updated = await db.updateProduct(slug, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "UPDATE_PRODUCT",
    targetType: "product",
    targetId: slug,
    details: { updatedFields: Object.keys(parsed.data) },
  });

  return NextResponse.json({ product: updated });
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
  const deleted = await db.deleteProduct(slug);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "DELETE_PRODUCT",
    targetType: "product",
    targetId: slug,
  });

  return NextResponse.json({ ok: true });
}
