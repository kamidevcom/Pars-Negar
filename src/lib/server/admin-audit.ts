import "server-only";
import { getDatabase } from "@/lib/server/database";

export async function writeAdminAudit(
  action: string,
  entityType: string,
  entityId: string,
  metadata: Record<string, unknown> = {},
) {
  try {
    const sql = getDatabase();
    await sql`INSERT INTO admin_audit_log (actor, action, entity_type, entity_id, metadata)
      VALUES ('admin', ${action}, ${entityType}, ${entityId.slice(0, 180)}, ${JSON.stringify(metadata)}::jsonb)`;
  } catch (error) {
    console.error("[admin-audit] Could not record an administrative event.", error);
  }
}
