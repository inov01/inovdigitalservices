// Applies the SQL files in supabase/migrations that are not in the database yet.
// The project has no migration history table, so each file is recognised by the
// main object it creates. Every file is transactional (begin/commit) and purely
// additive, so a failure leaves the database unchanged.
//
//   MODE=check  only reports what would be applied (default)
//   MODE=apply  applies the missing files in order
//
// Needs SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID. Nothing secret is printed.
import { readFile } from "node:fs/promises"

const { SUPABASE_ACCESS_TOKEN: token, SUPABASE_PROJECT_ID: project, MODE = "check" } = process.env
if (!token || !project) throw new Error("SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID are required")

const MIGRATIONS = [
  { file: "20261212100000_learning_accounts.sql", marker: "learning.courses" },
  { file: "20261212110000_freelance_accounts.sql", marker: "public.freelance_profiles" },
  { file: "20261212120000_instructor_pilot.sql", marker: "public.instructor_profiles" },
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
for (const { file, marker } of MIGRATIONS) {
  const [{ present }] = await query(`select to_regclass('${marker}') is not null as present`)
  if (present) { console.log(`already applied  ${file}`); continue }
  if (MODE !== "apply") { console.log(`would apply      ${file}`); continue }
  try {
    await query(await readFile(new URL(`../supabase/migrations/${file}`, import.meta.url), "utf8"))
    const [{ present: ok }] = await query(`select to_regclass('${marker}') is not null as present`)
    console.log(ok ? `applied          ${file}` : `NOT VERIFIED    ${file}`)
    if (!ok) failed = true
  } catch (error) {
    console.error(`FAILED           ${file}\n${error.message}`)
    failed = true
    break // later files depend on earlier ones
  }
}
if (failed) process.exit(1)
