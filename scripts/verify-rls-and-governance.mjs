import assert from "node:assert/strict";
import fs from "node:fs";

// Read public Supabase URL & Anon Key from .env.local for live RLS testing
const envContent = fs.existsSync(".env.local")
  ? fs.readFileSync(".env.local", "utf8")
  : "";
const urlMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/);
const keyMatch = envContent.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/);

const SUPABASE_URL = (
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  (urlMatch ? urlMatch[1].trim() : "")
).replace(/\/$/, "");
const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  (keyMatch ? keyMatch[1].trim() : "");

if (!SUPABASE_URL || !ANON_KEY) {
  console.error("Missing Supabase public config for live RLS verification.");
  process.exit(1);
}

const headers = {
  apikey: ANON_KEY,
  Authorization: `Bearer ${ANON_KEY}`,
  "Content-Type": "application/json",
};

async function verifyLiveRls() {
  console.log("Running Live Supabase RLS & Clinical Security Verification...");

  // 1. Public read of published diseases works
  const disRes = await fetch(
    `${SUPABASE_URL}/rest/v1/ht_diseases?select=slug,editorial_status,is_clinically_reviewed`,
    { headers }
  );
  assert.equal(disRes.status, 200);
  const diseases = await disRes.json();
  assert.ok(diseases.length >= 9, `Expected >=9 diseases, got ${diseases.length}`);
  assert.ok(
    diseases.every((d) =>
      ["approved", "published"].includes(d.editorial_status)
    ),
    "Anon must ONLY see approved or published diseases"
  );
  console.log(`PASS 1: Public read of ht_diseases returned ${diseases.length} published guides only`);

  // 2. Public read of trusted sources works
  const srcRes = await fetch(
    `${SUPABASE_URL}/rest/v1/ht_trusted_sources?select=slug`,
    { headers }
  );
  assert.equal(srcRes.status, 200);
  const sources = await srcRes.json();
  assert.ok(sources.length >= 9);
  console.log(`PASS 2: Public read of ht_trusted_sources returned ${sources.length} authorities`);

  // 3. Preserved ht_videos RLS still hides under_review items
  const vidRes = await fetch(
    `${SUPABASE_URL}/rest/v1/ht_videos?select=slug,status`,
    { headers }
  );
  const videos = await vidRes.json();
  assert.equal(videos.length, 10);
  assert.ok(videos.every((v) => v.status === "published"));
  console.log("PASS 3: Preserved ht_videos RLS hides unpublished queue items");

  // 4. Audit logs are strictly hidden from anonymous users
  const auditRes = await fetch(
    `${SUPABASE_URL}/rest/v1/ht_editorial_audit_logs?select=id`,
    { headers }
  );
  const audits = await auditRes.json();
  assert.ok(!Array.isArray(audits) || audits.length === 0);
  console.log("PASS 4: Immutable ht_editorial_audit_logs isolated from anonymous readers");

  // 5. Patient bookmarks & learning history isolated from anonymous users
  const bmRes = await fetch(
    `${SUPABASE_URL}/rest/v1/ht_patient_bookmarks?select=id`,
    { headers }
  );
  const bms = await bmRes.json();
  assert.ok(!Array.isArray(bms) || bms.length === 0);
  console.log("PASS 5: Private ht_patient_bookmarks isolated from anonymous readers");

  // 6. Misinformation reports isolated from anonymous scraping
  const repRes = await fetch(
    `${SUPABASE_URL}/rest/v1/ht_misinformation_reports?select=id`,
    { headers }
  );
  const reps = await repRes.json();
  assert.ok(!Array.isArray(reps) || reps.length === 0);
  console.log("PASS 6: Submitted ht_misinformation_reports isolated from public scraping");

  // 7. Unauthorized anonymous write to ht_diseases is blocked by RLS
  const writeAttempt = await fetch(`${SUPABASE_URL}/rest/v1/ht_diseases`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      slug: "unauthorized-test",
      name: "Unauthorized",
    }),
  });
  assert.ok(
    writeAttempt.status === 401 || writeAttempt.status === 403 || writeAttempt.status === 400,
    `Expected unauthorized status, got ${writeAttempt.status}`
  );
  console.log(`PASS 7: Anonymous disease mutation blocked (${writeAttempt.status})`);

  console.log("ALL 7 LIVE SUPABASE RLS & GOVERNANCE CHECKS PASSED.");
}

verifyLiveRls().catch((err) => {
  console.error("LIVE RLS VERIFICATION FAILED:", err);
  process.exit(1);
});
