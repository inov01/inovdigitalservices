import { publicOrigin } from "./_origin.js"

export default function handler(req, res) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8")
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400")
  res.statusCode = 200
  res.end(req.method === "HEAD" ? undefined : `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /compte\nDisallow: /paiement\n\nSitemap: ${publicOrigin(req)}/sitemap.xml\n`)
}
