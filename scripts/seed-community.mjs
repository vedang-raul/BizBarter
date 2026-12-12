/**
 * Seed script: creates 19 BizBarter community accounts + 1 offer each
 * against the LIVE site. Run with: node scripts/seed-community.mjs
 * Writes credentials to: scripts/community-credentials.txt
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const BASE_URL = "https://bizbarter.requisor.io";
const OUT_FILE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "community-credentials.txt"
);

// Map Airtable category tags → valid DB enum values
function mapCategory(raw) {
  if (!raw) return "Other";
  const r = raw.toLowerCase();
  if (r.includes("marketing")) return "Marketing";
  if (r.includes("tech") || r.includes("development")) return "Development";
  if (r.includes("legal")) return "Legal";
  if (r.includes("consumer") || r.includes("operations")) return "Admin";
  if (r.includes("coaching")) return "Coaching";
  return "Other";
}

function parseValue(raw) {
  if (!raw) return null;
  const n = parseInt(raw.replace(/[^0-9]/g, ""), 10);
  return isNaN(n) ? null : n;
}

function makeUsername(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(".");
}

function randomPassword(len = 12) {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  let p = "";
  for (let i = 0; i < len; i++)
    p += chars[Math.floor(Math.random() * chars.length)];
  return p;
}

// ---- DATA ----------------------------------------------------------------
// Extracted & cleaned from: docs/Bizstarts community-Grid view.csv
const USERS = [
  {
    name: "Natasha Broxton",
    business: "Select Auto Parts & Sales",
    offer: "Tire installation for marketing strategy. Recycled Auto parts in stock. Tow service during business hours.",
    category: "Marketing",
    value: null,
    notes: "",
  },
  {
    name: "Vanessa D. Johnson",
    business: "A Miracle Happened Wellness and Birth Services",
    offer: "Massage, Class passes for Yoga, Step Aerobics, Walkerobics.",
    category: "Other",
    value: null,
    notes: "",
  },
  {
    name: "Edith Carter",
    business: "Rooted & Planted, MKE",
    offer: "2 bags of roasted coffee / 1 hr website consultation",
    category: "Development",
    value: null,
    notes: "Willing to offer plant subscription or help complete a task for your business.",
  },
  {
    name: "Semma McCrary",
    business: "Semma's Sunflower Organics",
    offer: "Candle Making Workshop",
    category: "Other",
    value: 100,
    notes: "",
  },
  {
    name: "Howard Green",
    business: "Howard Green Associates LLC",
    offer: "1 hour Business Consulting",
    category: "Marketing",
    value: 200,
    notes: "One-on-one training on conflict management and basic business operations (1 hr sessions). Help with online marketing/sales letters.",
  },
  {
    name: "Angel Flemister",
    business: "Angel Inspires Enterprises",
    offer: "Tax preparation",
    category: "Legal",
    value: null,
    notes: "",
  },
  {
    name: "Samantha Collier",
    business: "TeamTeal365",
    offer: "2 bags of roasted coffee / 1 hr website consultation",
    category: "Other",
    value: null,
    notes: "",
  },
  {
    name: "Emily Honor Hubbard",
    business: "Empathic Engineering",
    offer: "Design a 2-hour high-impact workshop that leads to sales // 1 hour accounting setup advice",
    category: "Other",
    value: 200,
    notes: "Skills include public speaking, workshop design, project management, and accounting setup.",
  },
  {
    name: "Seidah Reed",
    business: "The CupcakeQueen Cafe",
    offer: "Two dozen cupcakes of choice or a 6-person charcuterie board",
    category: "Marketing",
    value: null,
    notes: "Assistance with website building and marketing strategies. Also open to catering events.",
  },
  {
    name: "Alicia Thee Chef",
    business: "Tasteful Events Catering LLC",
    offer: "Cooking demos and/or catered food in exchange for grant writing services",
    category: "Other",
    value: null,
    notes: "",
  },
  {
    name: "Carolyn Lawrence",
    business: "Labor For Learning",
    offer: "Books, tutoring services, children's learning packages, workbooks, and tutoring resources for parents",
    category: "Marketing",
    value: 200,
    notes: "Bartering with Labor for Learning – investing in literacy and education. Let's exchange, empower, and elevate together.",
  },
  {
    name: "Chrishella Roche",
    business: "VIBEZ Creative Arts Space",
    offer: "1-on-1 strategy consulting + Art Kit",
    category: "Marketing",
    value: null,
    notes: "",
  },
  {
    name: "Tolu Ojesina",
    business: "Modaheadwraps",
    offer: "HeadWraps – African print headwrap / matching purse",
    category: "Marketing",
    value: null,
    notes: "",
  },
  {
    name: "Ana Contreras",
    business: "AG Sealcoat LLC",
    offer: "Sealcoating service – open to bartering, flexible on what's exchanged",
    category: "Legal",
    value: null,
    notes: "Provides a physical service, very open to exploring barter options.",
  },
  {
    name: "Trinity Mason",
    business: "Thrift-Tee Business",
    offer: "1 top or bottom + accessory / 1 hour of legal consultation",
    category: "Marketing",
    value: null,
    notes: "",
  },
  {
    name: "Dayanne Vega",
    business: "Circo Creativo Marketing",
    offer: "Website development and optimization, content planning, strategy development, coaching, email marketing campaigns",
    category: "Marketing",
    value: null,
    notes: "Open to bartering for event planning, bartending, florals and more.",
  },
  {
    name: "Brillit Herrera",
    business: "Nail Studio Aesthetics LLC",
    offer: "Beauty services",
    category: "Marketing",
    value: null,
    notes: "Beauty services and business services open for trade.",
  },
  {
    name: "Julea Ferrara",
    business: "J. Ferrara Consulting Solutions",
    offer: "Technology Consulting / AI Prompting",
    category: "Development",
    value: null,
    notes: "",
  },
  {
    name: "Makeisha Gross",
    business: "Bizsentials Cleansentials",
    offer: "Business Set Up / Cleaning Services / Virtual Assistant",
    category: "Admin",
    value: null,
    notes: "",
  },
];

// ---- HELPERS -------------------------------------------------------------
async function post(path, body, cookie) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers["Cookie"] = cookie;
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    redirect: "follow",
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { _raw: text }; }
  return { status: res.status, json, cookie: res.headers.get("set-cookie") };
}

// ---- MAIN ----------------------------------------------------------------
async function run() {
  const lines = [
    "BizBarter Community – Account Credentials",
    "==========================================",
    `Generated: ${new Date().toISOString()}`,
    "",
    "Name | Username | Password | Business | Status",
    "-----+----------+----------+----------+-------",
  ];

  for (const u of USERS) {
    const username = makeUsername(u.name);
    const password = randomPassword();
    const email = `${username}@bizbarter-seed.local`;

    // 1. Register
    const reg = await post("/api/register", {
      username,
      email,
      password,
      name: u.name,
      companyName: u.business,
      about: u.notes || undefined,
    });

    if (reg.status !== 201) {
      const msg = `FAILED registration (${reg.status}): ${JSON.stringify(reg.json)}`;
      console.error(`✗ ${u.name}: ${msg}`);
      lines.push(`${u.name} | ${username} | ${password} | ${u.business} | ${msg}`);
      continue;
    }

    const sessionCookie = reg.cookie;
    console.log(`✓ Registered: ${u.name} (${username})`);

    // 2. Create offer
    const offerRes = await post(
      "/api/offers",
      {
        title: u.offer.slice(0, 100),
        description: u.notes ? `${u.offer}\n\n${u.notes}` : u.offer,
        category: mapCategory(u.category),
        estimatedValue: u.value,
        isRemoteFriendly: true,
        city: null,
        country: null,
      },
      sessionCookie
    );

    if (offerRes.status !== 201) {
      const msg = `offer FAILED (${offerRes.status}): ${JSON.stringify(offerRes.json)}`;
      console.error(`  ✗ offer for ${u.name}: ${msg}`);
      lines.push(`${u.name} | ${username} | ${password} | ${u.business} | reg OK, ${msg}`);
    } else {
      console.log(`  ✓ Offer created for ${u.name}`);
      lines.push(`${u.name} | ${username} | ${password} | ${u.business} | OK`);
    }

    // small delay to avoid hammering
    await new Promise((r) => setTimeout(r, 300));
  }

  fs.writeFileSync(OUT_FILE, lines.join("\n") + "\n", "utf8");
  console.log(`\nCredentials saved to: ${OUT_FILE}`);
}

run().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
