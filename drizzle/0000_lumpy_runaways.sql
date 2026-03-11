CREATE TABLE `gig_transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`gig_id` text NOT NULL,
	`milestone_id` text,
	`type` text NOT NULL,
	`payd_tx_id` text,
	`payd_escrow_id` text,
	`amount` real NOT NULL,
	`currency` text DEFAULT 'KES' NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`metadata` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`gig_id`) REFERENCES `gigs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`milestone_id`) REFERENCES `milestones`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `gigs` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`client_id` text NOT NULL,
	`talent_id` text,
	`category` text,
	`currency` text DEFAULT 'KES' NOT NULL,
	`budget` real NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`funded_amount` real DEFAULT 0 NOT NULL,
	`escrowed_amount` real DEFAULT 0 NOT NULL,
	`released_amount` real DEFAULT 0 NOT NULL,
	`payout_rail` text DEFAULT 'mpesa',
	`due_at` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`client_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`talent_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `milestones` (
	`id` text PRIMARY KEY NOT NULL,
	`gig_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`amount` real NOT NULL,
	`order` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`escrow_id` text,
	`transaction_id` text,
	`due_at` text,
	`completed_at` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`gig_id`) REFERENCES `gigs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`role` text NOT NULL,
	`wallet_id` text,
	`external_id` text,
	`avatar_url` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);