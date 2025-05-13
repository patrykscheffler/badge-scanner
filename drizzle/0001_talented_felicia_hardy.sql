ALTER TABLE `logs` RENAME COLUMN "date" TO "created_at";--> statement-breakpoint
ALTER TABLE `logs` ADD `script_id` integer;--> statement-breakpoint
ALTER TABLE `logs` ADD `effect` integer;--> statement-breakpoint
ALTER TABLE `logs` ADD `effect_details` integer;--> statement-breakpoint
ALTER TABLE `logs` ADD `synced` integer DEFAULT false;--> statement-breakpoint
ALTER TABLE `logs` DROP COLUMN `hash`;--> statement-breakpoint
ALTER TABLE `logs` DROP COLUMN `type`;--> statement-breakpoint
ALTER TABLE `logs` DROP COLUMN `reason`;--> statement-breakpoint
ALTER TABLE `scripts` ADD `semafor_mode` text;