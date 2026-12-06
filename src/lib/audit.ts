import { getDatabase } from "./db";

export async function logAudit(params: {
  actorUserId: number | null;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId?: string | number | null;
  details?: Record<string, unknown>;
}) {
  try {
    const db = await getDatabase();
    await db.logAudit({
      actorUserId: params.actorUserId,
      actorEmail: params.actorEmail,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId != null ? String(params.targetId) : null,
      details: params.details ?? null,
    });
  } catch {
    // Audit logging should never crash request flow if DB is momentarily busy
  }
}

export async function logActivity(
  eventType: string,
  path: string,
  locale = "en"
) {
  try {
    const db = await getDatabase();
    await db.logActivity(eventType, path, locale);
  } catch {
    // Non-blocking activity tracker
  }
}
