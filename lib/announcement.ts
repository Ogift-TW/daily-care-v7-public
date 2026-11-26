import { and, eq } from 'drizzle-orm';
import { getDb } from '../db';
import { announcementSettings } from '../db/schema';
import { DEFAULT_ANNOUNCEMENT } from './announcement-config.mjs';

export type Announcement = {
  text: string;
  mobileFontSize: number;
  desktopFontSize: number;
  enabled: boolean;
  version: number;
  updatedAt: string | null;
};

export async function getAnnouncement(): Promise<Announcement> {
  const [row] = await getDb().select().from(announcementSettings).where(eq(announcementSettings.id, 1));
  if (!row) return { ...DEFAULT_ANNOUNCEMENT };
  const { id, ...settings } = row;
  return settings;
}

export async function publishAnnouncement(input: Announcement): Promise<Announcement | null> {
  const values = {
    text: input.text.trim(),
    mobileFontSize: input.mobileFontSize,
    desktopFontSize: input.desktopFontSize,
    enabled: input.enabled,
    version: input.version + 1,
    updatedAt: new Date().toISOString(),
  };
  const db = getDb();
  const rows = input.version === 0
    ? await db.insert(announcementSettings).values({ id: 1, ...values }).onConflictDoNothing().returning()
    : await db.update(announcementSettings).set(values).where(and(
        eq(announcementSettings.id, 1), eq(announcementSettings.version, input.version),
      )).returning();
  if (!rows.length) return null;
  const { id, ...settings } = rows[0];
  return settings;
}
