import { blogCanonical, DEFAULT_LANG, localizedUrl, resolveBlogPage } from "../src/data/blogSeo.js"
import { publicOrigin } from "./_origin.js"

const PROJECT = process.env.SUPABASE_PROJECT_ID || "enwbfsbcxoqqnbkrngyb"
const PUBLISHABLE_KEY = process.env.SUPABASE_ANON_KEY || "sb_publishable_hlRvsVjBfiow-U4xA7FTrQ_JuamG6qV"

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])

function safeImage(value, origin) {
  try {
    const url = new URL(value || "/og-image.png", origin)
    if (url.protocol === "https:" && !url.username && !url.password) return url.href
  } catch { /* Use the default for invalid or unsupported image URLs. */ }
  return `${origin}/og-image.png`
}

export function withBlogMeta(html, page, origin) {
  const title = `${page.title} | INOV Digital Services`
  const canonical = blogCanonical(origin, page)
  const image = safeImage(page.image, origin)
  const tags = [
    `<title>${esc(title)}</title>`,
    `<link rel="canonical" href="${esc(canonical)}">`,
    ...page.langs.map((lang) => `<link rel="alternate" hreflang="${lang}" href="${esc(localizedUrl(origin, page.path, lang))}">`),
  ]
  if (page.langs.length) tags.push(`<link rel="alternate" hreflang="x-default" href="${esc(localizedUrl(origin, page.path, page.langs.includes(DEFAULT_LANG) ? DEFAULT_LANG : page.langs[0]))}">`)
  for (const [attribute, name, content] of [
    ["name", "description", page.excerpt], ["property", "og:type", page.type],
    ["property", "og:title", title], ["property", "og:description", page.excerpt],
    ["property", "og:url", canonical], ["property", "og:image", image],
    ["name", "twitter:title", title], ["name", "twitter:description", page.excerpt], ["name", "twitter:image", image],
  ]) tags.push(`<meta ${attribute}="${name}" content="${esc(content)}">`)

  if (page.type === "article") {
    const ld = { "@context": "https://schema.org", "@type": "BlogPosting", headline: page.title, description: page.excerpt, mainEntityOfPage: canonical, image, inLanguage: page.lang, author: { "@type": "Organization", name: "INOV Digital Services" } }
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`)
  }
  const clean = html.replace(/<title>[^<]*<\/title>|<link\b[^>]*\brel="(?:canonical|alternate)"[^>]*>|<meta\b[^>]*(?:name="(?:description|twitter:title|twitter:description|twitter:image)"|property="og:(?:type|title|description|url|image|locale)")[^>]*>/gi, "")
  const localized = page.lang ? clean.replace(/<html\b[^>]*>/i, `<html lang="${page.lang}"${page.lang === "ar" ? ' dir="rtl"' : ""}>`) : clean
  return localized.replace(/<\/head>/i, () => `${tags.join("\n")}\n</head>`)
}

async function fetchSettings() {
  try {
    const response = await fetch(`https://${PROJECT}.supabase.co/functions/v1/make-server-df4bb120/settings`, {
      headers: { Authorization: `Bearer ${PUBLISHABLE_KEY}` },
      signal: AbortSignal.timeout(2400),
    })
    if (response.ok) return (await response.json()).settings
  } catch { /* Existing static articles still work during a backend outage. */ }
}

async function fetchShell(origin) {
  const response = await fetch(`${origin}/index.html`, { signal: AbortSignal.timeout(3000), redirect: "error" })
  if (!response.ok) throw new Error("Site shell unavailable")
  const html = await response.text()
  if (!html.includes('id="root"')) throw new Error("Site shell not found")
  return html
}

function notAvailable(res, status) {
  res.statusCode = status
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  res.setHeader("X-Robots-Tag", "noindex, follow")
  if (status === 503) res.setHeader("Retry-After", "60")
  const title = status === 404 ? "Article introuvable" : "Blog temporairement indisponible"
  return res.end(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | INOV Digital Services</title><main><h1>${title}</h1><p><a href="/blog">Retour au blog</a></p></main></html>`)
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.statusCode = 405
    res.setHeader("Allow", "GET, HEAD")
    return res.end()
  }
  const slug = req.query?.article
  if (slug !== undefined && (typeof slug !== "string" || !/^[\w-]{1,140}$/.test(slug))) return notAvailable(res, 404)
  const origin = publicOrigin(req)
  const settings = slug ? await fetchSettings() : undefined
  const page = resolveBlogPage(slug, req.query?.lang, settings)
  if (!page) return notAvailable(res, settings ? 404 : 503)
  try {
    const html = await fetchShell(origin)
    res.setHeader("Content-Type", "text/html; charset=utf-8")
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=120")
    res.statusCode = 200
    return res.end(req.method === "HEAD" ? undefined : withBlogMeta(html, page, origin))
  } catch { return notAvailable(res, 503) }
}
