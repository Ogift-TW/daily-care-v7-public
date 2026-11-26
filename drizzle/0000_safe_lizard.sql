CREATE TABLE `announcement_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`text` text NOT NULL,
	`mobile_font_size` integer NOT NULL,
	`desktop_font_size` integer NOT NULL,
	`enabled` integer NOT NULL,
	`version` integer NOT NULL,
	`updated_at` text NOT NULL
);
