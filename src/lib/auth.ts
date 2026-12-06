import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDatabase } from "./db";
import { hashToken, signToken, verifySignedToken } from "./auth-crypto";

export const SESSION_COOKIE_NAME = "vn_session";
const SESSION_TTL_DAYS = 7;

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  preferred_locale: string;
  preferred_assistant_name: string;
  created_at: string;
}

export async function createSession(userId: number): Promise<{
  cookieValue: string;
  expiresAt: string;
}> {
  const db = await getDatabase();
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresDate = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  );
  const expiresAt = expiresDate.toISOString();

  await db.createSession(userId, tokenHash, expiresAt);

  return {
    cookieValue: signToken(rawToken),
    expiresAt,
  };
}

export async function revokeSessionByCookie(cookieValue: string | undefined) {
  if (!cookieValue) return;
  const rawToken = verifySignedToken(cookieValue);
  if (!rawToken) return;
  const db = await getDatabase();
  await db.deleteSession(hashToken(rawToken));
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const signed = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!signed) return null;

  const rawToken = verifySignedToken(signed);
  if (!rawToken) return null;

  const db = await getDatabase();
  const sessionUser = await db.getSessionUser(hashToken(rawToken));
  if (!sessionUser) return null;

  if (new Date(sessionUser.expires_at).getTime() < Date.now()) {
    await db.deleteSession(hashToken(rawToken));
    return null;
  }

  return {
    id: sessionUser.id,
    name: sessionUser.name,
    email: sessionUser.email,
    role: sessionUser.role,
    preferred_locale: sessionUser.preferred_locale,
    preferred_assistant_name: sessionUser.preferred_assistant_name,
    created_at: sessionUser.created_at,
  };
}

export function getSessionCookieOptions(expiresAt: string) {
  const isHttps =
    process.env.VOLTNEST_COOKIE_SECURE === "true" ||
    Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"));

  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    expires: new Date(expiresAt),
  };
}
