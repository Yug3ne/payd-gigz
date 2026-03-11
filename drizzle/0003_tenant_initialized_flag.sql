ALTER TABLE `tenants` ADD COLUMN `is_initialized` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE `tenants`
SET `is_initialized` = 1
WHERE `payd_api_username` IS NOT NULL
  AND `payd_api_password` IS NOT NULL
  AND `payd_account_username` IS NOT NULL;
