// Tells Supabase which public address the site uses, so that:
//  - sign-up confirmation and password-reset e-mails link to the site, not localhost
//  - e-mails sent by the edge function use the site address (SITE_URL secret)
// Idempotent. Needs SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID. Nothing secret is printed.
const { SUPABASE_ACCESS_TOKEN: token, SUPABASE_PROJECT_ID: project, DOMAIN = "inovdigitalservices.com" } = process.env
if (!token || !project) throw new Error("SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID are required")

const base = `https://api.supabase.com/v1/projects/${project}`
async function api(path, method = "GET", body) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${path}: HTTP ${res.status} ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : null
}

const siteUrl = `https://${DOMAIN}`
const allowed = [`${siteUrl}/**`, `https://www.${DOMAIN}/**`, "https://inov-digital-services.vercel.app/**"]

const before = await api("/config/auth")
console.log(`auth site_url before: ${before.site_url}`)
const keep = String(before.uri_allow_list ?? "").split(",").map((v) => v.trim()).filter((v) => v && !v.includes("localhost"))
const uriAllowList = [...new Set([...keep, ...allowed])].join(",")
await api("/config/auth", "PATCH", { site_url: siteUrl, uri_allow_list: uriAllowList })
const after = await api("/config/auth")
console.log(`auth site_url after:  ${after.site_url}`)
console.log(`auth redirect allow-list: ${after.uri_allow_list}`)
if (after.site_url !== siteUrl) { console.error("site_url was not updated"); process.exit(1) }

await api("/secrets", "POST", [{ name: "SITE_URL", value: siteUrl }])
const names = (await api("/secrets")).map((s) => s.name)
console.log(`SITE_URL secret ${names.includes("SITE_URL") ? "set" : "NOT FOUND"}`)
if (!names.includes("SITE_URL")) process.exit(1)
