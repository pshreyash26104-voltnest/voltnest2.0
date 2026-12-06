import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return timingSafeEqual(derived, original);
}

export function getSessionSecret(): string {
  return (
    process.env.VOLTNEST_SESSION_SECRET ||
    "voltnest-ephemeral-dev-secret-set-env-in-production"
  );
}

export function hashToken(token: string): string {
  return createHmac("sha256", getSessionSecret()).update(token).digest("hex");
}

export function signToken(rawToken: string): string {
  const sig = createHmac("sha256", getSessionSecret()).update(rawToken).digest("hex");
  return `${rawToken}.${sig}`;
}

export function verifySignedToken(signedValue: string): string | null {
  const idx = signedValue.lastIndexOf(".");
  if (idx <= 0) return null;
  const rawToken = signedValue.slice(0, idx);
  const sigHex = signedValue.slice(idx + 1);
  const expectedHex = createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("hex");
  const actual = Buffer.from(sigHex, "hex");
  const expected = Buffer.from(expectedHex, "hex");
  if (actual.length !== expected.length) return null;
  return timingSafeEqual(actual, expected) ? rawToken : null;
}
