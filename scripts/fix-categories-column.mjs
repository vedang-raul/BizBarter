/**
 * Converts old plain-text `categories` values to JSON arrays in the DB.
 * Run once after the db:push rename migration.
 * Usage: node scripts/fix-categories-column.mjs
 */
import pg from "pg";

const { Client } = pg;

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  // Show what we're working with
  const { rows: sampleOffers } = await client.query(
    "SELECT id, categories FROM offers LIMIT 5"
  );
  console.log("Sample offer rows:", sampleOffers);

  // Convert plain text values to JSON arrays for offers
  // e.g. "Marketing" → '["Marketing"]'
  // Already JSON arrays (starting with '[') are left untouched.
  const offersResult = await client.query(`
    UPDATE offers
    SET categories = to_json(ARRAY[categories::text])::json
    WHERE categories IS NOT NULL
      AND categories::text NOT LIKE '[%'
  `);
  console.log(`Updated ${offersResult.rowCount} offer rows`);

  // Same for requests
  const requestsResult = await client.query(`
    UPDATE requests
    SET categories = to_json(ARRAY[categories::text])::json
    WHERE categories IS NOT NULL
      AND categories::text NOT LIKE '[%'
  `);
  console.log(`Updated ${requestsResult.rowCount} request rows`);

  console.log("\nDone. Categories column is now JSON arrays.");
} finally {
  await client.end();
}
