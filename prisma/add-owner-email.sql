-- 1. Run before deploying. Safe with the old code: the column is optional.
ALTER TABLE "Recipe" ADD COLUMN IF NOT EXISTS "ownerEmail" TEXT;

-- 2. See which author names exist.
SELECT author, COUNT(*) FROM "Recipe" WHERE "ownerEmail" IS NULL GROUP BY author;

-- 3. Assign existing recipes, once per person (use lowercase emails).
--    Until assigned, a recipe can be read but not edited or deleted.
-- UPDATE "Recipe" SET "ownerEmail" = 'person@example.com' WHERE author = 'Name' AND "ownerEmail" IS NULL;
