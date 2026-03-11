CREATE TABLE `integrator_owners` (
	`id` text PRIMARY KEY NOT NULL,
	`payd_account_username` text NOT NULL,
	`payd_integrator_id` text,
	`owner_user_id` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`owner_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `integrator_owners_payd_account_username_unique` ON `integrator_owners` (`payd_account_username`);
