import { sitemap } from "../scripts/sitemap.mjs"
import { publicOrigin } from "./_origin.js"

export default function handler(req, res) {
  res.setHeader("Content-Type", "application/xml; charset=utf-8")
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400")
  res.statusCode = 200
  res.end(req.method === "HEAD" ? undefined : sitemap(publicOrigin(req)))
}
