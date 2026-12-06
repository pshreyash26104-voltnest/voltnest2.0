import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/db";
import { verifyPassword } from "@/lib/auth-crypto";
import {
  createSession,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "login"), 12, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  }

  const db = await getDatabase();
  const user = await db.getUserByEmail(parsed.data.email.toLowerCase());

  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const { cookieValue, expiresAt } = await createSession(user.id);

  const response = NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferred_locale: user.preferred_locale,
      preferred_assistant_name: user.preferred_assistant_name,
    },
  });

  response.cookies.set(
    SESSION_COOKIE_NAME,
    cookieValue,
    getSessionCookieOptions(expiresAt)
  );
  return response;
}
