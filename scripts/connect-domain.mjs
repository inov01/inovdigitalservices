// Points the Cloudflare zone at Vercel: apex A record and www CNAME, DNS only
// (Vercel cannot issue its certificate behind the Cloudflare proxy).
// Idempotent, and never overwrites a record that already has another purpose.
const token = process.env.CLOUDFLARE_API_TOKEN
const domain = process.env.DOMAIN || "inovdigitalservices.com"
if (!token) throw new Error("CLOUDFLARE_API_TOKEN is required")

async function cf(path, method = "GET", body) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || !json.success) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(json.errors ?? json).slice(0, 300)}`)
  return json.result
}

const [zone] = await cf(`/zones?name=${domain}`)
if (!zone) throw new Error(`zone ${domain} not found`)
console.log(`zone ${zone.name} (${zone.status})`)

const wanted = [
  { type: "A", name: domain, content: "76.76.21.21" },
  { type: "CNAME", name: `www.${domain}`, content: "cname.vercel-dns.com" },
]
let failed = false
for (const record of wanted) {
  const existing = (await cf(`/zones/${zone.id}/dns_records?name=${record.name}&per_page=50`))
    .filter((r) => ["A", "AAAA", "CNAME"].includes(r.type))
  const same = existing.find((r) => r.type === record.type && r.content === record.content)
  if (same && !same.proxied) { console.log(`already set   ${record.type} ${record.name} -> ${record.content}`); continue }
  if (same) {
    await cf(`/zones/${zone.id}/dns_records/${same.id}`, "PATCH", { proxied: false })
    console.log(`proxy off     ${record.type} ${record.name}`); continue
  }
  if (existing.length) {
    console.error(`CONFLICT      ${record.name} already has ${existing.map((r) => `${r.type} ${r.content}`).join(", ")}; not changed`)
    failed = true; continue
  }
  await cf(`/zones/${zone.id}/dns_records`, "POST", { ...record, proxied: false, ttl: 1, comment: "Vercel" })
  console.log(`created       ${record.type} ${record.name} -> ${record.content}`)
}
if (failed) process.exit(1)
