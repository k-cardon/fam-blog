-- Safe to run again, and safe with the code from before it: the column is optional.
BEGIN;
-- Gives up instead of holding up the live site if the table is busy.
SET LOCAL lock_timeout = '10s';
ALTER TABLE "Recipe" ADD COLUMN IF NOT EXISTS "servings" INTEGER;
COMMIT;
