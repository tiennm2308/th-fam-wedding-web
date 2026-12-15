CREATE TABLE `raffle_results` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`winner_key` text NOT NULL,
	`prize` text NOT NULL,
	`participant_count` integer NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `raffle_results_winner_key_unique` ON `raffle_results` (`winner_key`);