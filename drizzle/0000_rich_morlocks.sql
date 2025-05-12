CREATE TABLE `logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` integer,
	`hash` text,
	`user_id` integer,
	`type` text,
	`reason` text
);
--> statement-breakpoint
CREATE TABLE `scripts` (
	`id` integer PRIMARY KEY NOT NULL,
	`type` text,
	`order` integer DEFAULT 0,
	`date_to` integer,
	`date_from` integer,
	`group_ids` text,
	`property_ids` text
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text
);
--> statement-breakpoint
CREATE TABLE `users` (
	`user_id` integer PRIMARY KEY NOT NULL,
	`hash` text,
	`group_id` integer,
	`property_ids` text,
	`accreditation` integer
);
