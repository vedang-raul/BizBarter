/**
 * Directly patches offer categories in the DB for the 19 seeded community accounts.
 * Usage: node --env-file=.env scripts/patch-offer-categories.mjs
 */
import pg from "pg";

const { Client } = pg;

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

// username → correct categories from Airtable CSV
const PATCHES = [
  { username: "natasha.broxton",  categories: ["Marketing", "Tech", "Operations"] },
  { username: "vanessa.d",        categories: ["Marketing", "Tech", "Legal", "Operations"] },
  { username: "edith.carter",     categories: ["Tech"] },
  { username: "semma.mccrary",    categories: ["Other"] },
  { username: "howard.green",     categories: ["Marketing"] },
  { username: "angel.flemister",  categories: ["Tech"] },
  { username: "samantha.collier", categories: ["Other"] },
  { username: "emily.honor",      categories: ["Other", "Marketing"] },
  { username: "seidah.reed",      categories: ["Marketing", "Other"] },
  { username: "alicia.thee",      categories: ["Other"] },
  { username: "carolyn.lawrence", categories: ["Marketing", "Tech", "Consumer Products"] },
  { username: "chrishella.roche", categories: ["Marketing", "Legal", "Operations", "Consumer Products"] },
  { username: "tolu.ojesina",     categories: ["Marketing"] },
  { username: "ana.contreras",    categories: ["Legal", "Marketing", "Other"] },
  { username: "trinity.mason",    categories: ["Marketing", "Legal"] },
  { username: "dayanne.vega",     categories: ["Other"] },
  { username: "brillit.herrera",  categories: ["Marketing"] },
  { username: "julea.ferrara",    categories: ["Marketing", "Legal", "Consumer Products"] },
  { username: "makeisha.gross",   categories: ["Legal", "Consumer Products", "Operations", "Marketing", "Tech", "Other"] },
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  for (const patch of PATCHES) {
    // Find user by username
    const { rows: users } = await client.query(
      "SELECT id FROM users WHERE username = $1",
      [patch.username]
    );

    if (!users.length) {
      console.error(`✗ User not found: ${patch.username}`);
      continue;
    }

    const userId = users[0].id;

    // Update all offers for this user
    const result = await client.query(
      "UPDATE offers SET categories = $1::json WHERE user_id = $2",
      [JSON.stringify(patch.categories), userId]
    );

    console.log(`✓ ${patch.username}: set [${patch.categories.join(", ")}] (${result.rowCount} offer updated)`);
  }

  console.log("\nDone.");
} finally {
  await client.end();
}
