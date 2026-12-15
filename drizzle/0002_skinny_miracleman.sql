CREATE TABLE `wish_ownership` (
	`wish_id` text PRIMARY KEY NOT NULL,
	`owner_hash` text,
	`google_id` text,
	FOREIGN KEY (`wish_id`) REFERENCES `wishes`(`id`) ON UPDATE no action ON DELETE cascade
);
