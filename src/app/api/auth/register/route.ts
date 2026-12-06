import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";
import { hashPassword } from "@/lib/auth-crypto";
import {
  createSession,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "register"), 8, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const db = await getDatabase();
  const existing = await db.getUserByEmail(email);

  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const passwordHash = hashPassword(parsed.data.password);
  const created = await db.createUser({
    name: parsed.data.name,
    email,
    password_hash: passwordHash,
    role: "customer",
    preferred_locale: parsed.data.preferred_locale,
    preferred_assistant_name: parsed.data.preferred_assistant_name,
  });

  const { cookieValue, expiresAt } = await createSession(created.id);

  const response = NextResponse.json(
    {
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        preferred_locale: created.preferred_locale,
        preferred_assistant_name: created.preferred_assistant_name,
      },
    },
    { status: 201 }
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    cookieValue,
    getSessionCookieOptions(expiresAt)
  );
  return response;
}
