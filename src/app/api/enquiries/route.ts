import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { getDatabase } from "@/lib/db";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { enquirySchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDatabase();
  if (user.role === "admin") {
    const enquiries = await db.listAllEnquiries();
    return NextResponse.json({ enquiries });
  }

  const enquiries = await db.listEnquiriesForUser(user.id, user.email);
  return NextResponse.json({ enquiries });
}

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "enquiry"), 10, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid submission" },
      { status: 400 }
    );
  }

  const currentUser = await getCurrentUser();
  const d = parsed.data;
  const db = await getDatabase();

  const created = await db.createEnquiry({
    user_id: currentUser?.id ?? null,
    type: d.type,
    name: d.name,
    email: d.email.toLowerCase(),
    phone: d.phone || null,
    locale: d.locale,
    product_slug: d.product_slug || null,
    room_count: d.room_count || null,
    assistant_name_choice: d.assistant_name_choice || null,
    hardware_preference: d.hardware_preference || null,
    message: d.message,
  });

  await logActivity(`enquiry_${d.type}`, `/${d.locale}/contact`, d.locale);

  return NextResponse.json(
    {
      id: created.id,
      referenceCode: `VN-${String(created.id).padStart(5, "0")}`,
      status: created.status,
    },
    { status: 201 }
  );
}
