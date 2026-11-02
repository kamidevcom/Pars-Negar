import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { contactConfig } from "@/data/site-config";
import { getDatabase } from "@/lib/server/database";
import type { ContactConfiguration } from "@/lib/types";

export interface ManagedSiteSettings {
  contact: ContactConfiguration;
  telegramChatId?: string;
}

export async function readSiteSettings(): Promise<ManagedSiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-settings");
  if (!process.env.DATABASE_URL && process.env.NODE_ENV === "development") return { contact: contactConfig };
  try {
    const sql = getDatabase();
    const rows = await sql`SELECT content FROM site_settings WHERE id = 'global'` as unknown as { content: Partial<ManagedSiteSettings> }[];
    const saved = rows[0]?.content;
    if (!saved) return { contact: contactConfig };
    const savedContact: Partial<ContactConfiguration> = saved.contact ?? {};
    return {
      contact: {
        ...contactConfig,
        ...savedContact,
        // Keep local map/NAP upgrades even if admin settings predate them.
        mapConfigured: contactConfig.mapConfigured || Boolean(savedContact.mapConfigured),
        mapEmbedUrl: contactConfig.mapEmbedUrl ?? savedContact.mapEmbedUrl,
        mapLinkUrl: contactConfig.mapLinkUrl ?? savedContact.mapLinkUrl,
        mapNote: contactConfig.mapNote || savedContact.mapNote || contactConfig.addressNote,
      },
      ...(typeof saved.telegramChatId === "string" ? { telegramChatId: saved.telegramChatId } : {}),
    };
  } catch (error) {
    console.error("[site-settings] Could not read settings; using defaults.", error);
    return { contact: contactConfig };
  }
}
