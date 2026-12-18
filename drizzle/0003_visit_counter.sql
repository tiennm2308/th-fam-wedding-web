CREATE TABLE `site_counters` (
	`key` text PRIMARY KEY NOT NULL,
	`value` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `visitor_presence` (
	`sid` text PRIMARY KEY NOT NULL,
	`last_seen` integer NOT NULL
);
