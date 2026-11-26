import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const announcementSettings = sqliteTable('announcement_settings', {
  id: integer('id').primaryKey(),
  text: text('text').notNull(),
  mobileFontSize: integer('mobile_font_size').notNull(),
  desktopFontSize: integer('desktop_font_size').notNull(),
  enabled: integer('enabled', { mode: 'boolean' }).notNull(),
  version: integer('version').notNull(),
  updatedAt: text('updated_at').notNull(),
});
