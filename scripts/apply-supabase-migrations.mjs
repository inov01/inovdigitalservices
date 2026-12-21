// Applies the SQL files in supabase/migrations that are not in the database yet.
// The project has no migration history table, so each file is recognised by the
// main object it creates. Every file is transactional (begin/commit) and purely
// additive, so a failure leaves the database unchanged.
//
//   MODE=check  only reports what would be applied (default)
//   MODE=apply  applies the missing files in order
//   MODE=test   runs the self-cleaning SQL tests (fixtures are rolled back)
//
// Needs SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID. Nothing secret is printed.
import { readFile } from "node:fs/promises"

const { SUPABASE_ACCESS_TOKEN: token, SUPABASE_PROJECT_ID: project, MODE = "check" } = process.env
if (!token || !project) throw new Error("SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID are required")

const table = (name) => `to_regclass('${name}') is not null`
const MIGRATIONS = [
  { file: "20261212100000_learning_accounts.sql", applied: table("learning.courses") },
  { file: "20261212110000_freelance_accounts.sql", applied: table("public.freelance_profiles") },
  { file: "20261212120000_instructor_pilot.sql", applied: table("public.instructor_profiles") },
  {
    file: "20261213090000_instructor_application_details.sql",
    applied: `exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'instructor_profiles' and column_name = 'details')`,
    test: "instructor_application_v2.sql",
  },
]

async function query(sql) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${project}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: sql }),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 600)}`)
  return JSON.parse(text)
}

let failed = false
if (MODE === "test") {
  for (const { file, applied, test } of MIGRATIONS.filter((m) => m.test)) {
    const [{ present }] = await query(`select ${applied} as present`)
    if (!present) { console.log(`TEST SKIPPED    ${test} (${file} is not applied)`); failed = true; continue }
    try {
      await query(await readFile(new URL(`../supabase/tests/${test}`, import.meta.url), "utf8"))
      console.log(`test passed      ${test}`)
    } catch (error) {
      console.error(`TEST FAILED      ${test}\n${error.message}`)
      failed = true
    }
  }
  process.exit(failed ? 1 : 0)
}
for (const { file, applied } of MIGRATIONS) {
  const [{ present }] = await query(`select ${applied} as present`)
  if (present) { console.log(`already applied  ${file}`); continue }
  if (MODE !== "apply") { console.log(`would apply      ${file}`); continue }
  try {
    await query(await readFile(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"))
    const [{ present: ok }] = await query(`select ${applied} as present`)
    console.log(ok ? `applied          ${file}` : `NOT VERIFIED    ${file}`)
    if (!ok) failed = true
  } catch (error) {
    console.error(`FAILED           ${file}\n${error.message}`)
    failed = true
    break // later files depend on earlier ones
  }
}
if (failed) process.exit(1)
