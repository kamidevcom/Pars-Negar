import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDatabase } from "@/lib/server/database";

export type ManagedContentKind = "article" | "portfolio" | "faq" | "site_text";

export interface ManagedContentRow {
  kind: ManagedContentKind;
  id: string;
  slug: string;
  sort_order: number;
  content: Record<string, unknown>;
  is_published: boolean;
  is_deleted: boolean;
  updated_at: string | Date;
}

export async function readManagedContent(kind: ManagedContentKind): Promise<ManagedContentRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(`site-content-${kind}`);
  if (!process.env.DATABASE_URL && process.env.NODE_ENV === "development") return [];
  try {
    const sql = getDatabase();
    return await sql`SELECT kind, id, slug, sort_order, content, is_published, is_deleted, updated_at
      FROM site_content_entries
      WHERE kind = ${kind}
      ORDER BY sort_order, slug` as unknown as ManagedContentRow[];
  } catch (error) {
    console.error(`[content] Could not read ${kind} entries; using local content.`, error);
    return [];
  }
}

export async function readPublishedSiteText(): Promise<Record<string, string>> {
  const entries = await readManagedContent("site_text");
  return Object.fromEntries(entries.filter((entry) => entry.is_published && !entry.is_deleted)
    .map((entry) => [entry.slug, String(entry.content.value ?? "")]));
}
