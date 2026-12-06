import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDatabase();
    const [products, enabledLanguages] = await Promise.all([
      db.listProducts(false),
      db.listLanguages(true),
    ]);

    return NextResponse.json({
      status: "ok",
      service: "voltnest-2.0",
      databaseDriver: db.driver,
      publishedProducts: products.length,
      enabledLanguages,
    });
  } catch {
    return NextResponse.json({ status: "error" }, { status: 500 });
  }
}
