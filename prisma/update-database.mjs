// Runs during the production build, before the new code goes live.
// If it fails, the build fails and the current site stays up.
import { spawnSync } from "node:child_process";

const { VERCEL, VERCEL_ENV, DATABASE_URL } = process.env;

if (VERCEL && !VERCEL_ENV) {
  console.error("Can't tell which environment this is, because VERCEL_ENV is missing.");
  process.exit(1);
}
if (VERCEL_ENV !== "production") {
  console.log("Skipping the database update, which only runs in production builds.");
  process.exit(0);
}
if (!DATABASE_URL) {
  console.error("Can't update the database, because DATABASE_URL is missing.");
  process.exit(1);
}

const { status } = spawnSync(
  "npx",
  ["prisma", "db", "execute", "--file", "prisma/add-servings.sql", "--schema", "prisma/schema.prisma"],
  { stdio: "inherit" },
);
process.exit(status ?? 1);
