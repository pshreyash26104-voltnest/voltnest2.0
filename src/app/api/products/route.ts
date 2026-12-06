import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getDatabase } from "@/lib/db";
import { productSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get("all") === "1";
  const db = await getDatabase();

  if (includeAll) {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const products = await db.listProducts(true);
    return NextResponse.json({ products });
  }

  const products = await db.listProducts(false);
  return NextResponse.json({ products });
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

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const db = await getDatabase();
  const existing = await db.getProductBySlug(parsed.data.slug, true);
  if (existing) {
    return NextResponse.json(
      { error: "Product slug already exists" },
      { status: 409 }
    );
  }

  const created = await db.createProduct(parsed.data);

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "CREATE_PRODUCT",
    targetType: "product",
    targetId: created.slug,
    details: { name: created.name, tier: created.tier },
  });

  return NextResponse.json({ product: created }, { status: 201 });
}
