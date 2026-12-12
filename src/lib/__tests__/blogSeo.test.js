import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import sharp from "sharp"
import { afterEach, describe, expect, it, vi } from "vitest"
import blogShare, { withBlogMeta } from "../../../api/blog-share.js"
import robots from "../../../api/robots.js"
import sitemapHandler from "../../../api/sitemap.js"
import { sitemap } from "../../../scripts/sitemap.mjs"
import catalog from "../../data/blogCatalog.json"
import { blogCoverImage, DEFAULT_BLOG_COVER } from "../../data/blogCovers.js"
import { blogCanonical, resolveBlogPage } from "../../data/blogSeo.js"

const shell = '<html lang="fr"><head><title>Accueil</title><link rel="canonical" href="https://example.com/"><meta name="description" content="Generic"></head><body><div id="root"></div></body></html>'

function response() {
  return { statusCode: 0, headers: {}, setHeader(name, value) { this.headers[name] = value }, end(body) { this.body = body } }
}

const VERCEL = "https://inov-digital-services.vercel.app"
const OFFICIAL = "https://inovdigitalservices.com"
const request = (article, host = "inov-digital-services.vercel.app") => ({ method: "GET", query: { article, lang: "ht" }, headers: { host } })
const fixture = (value) => ({ ok: true, json: async () => value, text: async () => shell })

afterEach(() => vi.unstubAllGlobals())

describe("blog SEO and localized content", () => {
  it("serves localized metadata and reciprocal alternatives in the initial HTML", () => {
    const page = resolveBlogPage("inov-digital-services", "ar", {})
    const html = withBlogMeta(shell, page, VERCEL)
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain('hreflang="ht"')
    expect(html).toContain('href="https://inov-digital-services.vercel.app/blog/inov-digital-services?lang=ar"')
    expect(html).toContain("الوكالة الإبداعية")
    expect(html).not.toContain("Generic")
    expect(blogCanonical(OFFICIAL, resolveBlogPage("logo", "en", {}))).toMatch(/\/logo-professionnel\?lang=en$/)
  })

  it("keeps body translations and the published sitemap in sync with the catalog", () => {
    const xml = sitemap(VERCEL)
    for (const [lang, articles] of Object.entries(catalog.summaries)) {
      const bodies = JSON.parse(readFileSync(`src/data/blog/${lang}.json`, "utf8"))
      expect(Object.keys(bodies).sort()).toEqual(articles.map(({ id }) => id).sort())
      expect(bodies["inov-digital-services"].length).toBeGreaterThan(35)
      expect(xml).toContain(`<loc>${VERCEL}/blog/inov-digital-services?lang=${lang}</loc>`)
    }
  })

  it("uses the same local cover for every translation and for all social metadata", () => {
    const slugs = new Set()
    for (const [lang, articles] of Object.entries(catalog.summaries)) {
      for (const { id } of articles) {
        const slug = catalog.slugs[id] ?? id
        slugs.add(slug)
        const expected = catalog.covers[slug].coverImage ?? DEFAULT_BLOG_COVER
        expect(blogCoverImage(slug)).toBe(expected)
        const page = resolveBlogPage(slug, lang, {})
        expect(page.coverImage).toBe(expected)
        const html = withBlogMeta(shell, page, VERCEL)
        expect(html).toContain(`<meta property="og:image" content="${VERCEL}${expected}">`)
        expect(html).toContain(`<meta name="twitter:image" content="${VERCEL}${expected}">`)
        expect(html).toContain(`"image":"${VERCEL}${expected}"`)
      }
    }
    expect(Object.keys(catalog.covers).sort()).toEqual([...slugs].sort())
    expect(resolveBlogPage(undefined, "fr", {}).coverImage).toBe(DEFAULT_BLOG_COVER)
  })

  it("ships distinct 1200 × 630 JPEGs for dedicated covers and a neutral fallback", async () => {
    const files = Object.entries(catalog.covers).flatMap(([slug, { coverImage }]) => {
      if (!coverImage) return []
      expect(coverImage).toBe(`/images/blog/${slug}.jpg`)
      return [coverImage]
    })
    files.push(DEFAULT_BLOG_COVER)
    const hashes = await Promise.all(files.map(async (file) => {
      const bytes = readFileSync(`public${file}`)
      expect(await sharp(bytes).metadata()).toMatchObject({ format: "jpeg", width: 1200, height: 630 })
      return createHash("sha256").update(bytes).digest("hex")
    }))
    expect(new Set(hashes).size).toBe(files.length)
  })

  it("returns a real 404 only when the editorial settings are available", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fixture({ settings: { blogsRemoved: ["logo"] } })))
    const knownDeleted = response()
    await blogShare(request("logo-professionnel"), knownDeleted)
    expect(knownDeleted.statusCode).toBe(404)
    expect(knownDeleted.headers["X-Robots-Tag"]).toBe("noindex, follow")
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")))
    const unknown = response()
    await blogShare(request("unknown"), unknown)
    expect(unknown.statusCode).toBe(503)
  })

  it("falls back to built-in content without the backend and supports admin slugs", async () => {
    vi.stubGlobal("fetch", vi.fn((url) => String(url).endsWith("/settings") ? Promise.reject(new Error("offline")) : Promise.resolve(fixture(null))))
    const fallback = response()
    await blogShare(request("inov-digital-services"), fallback)
    expect(fallback.statusCode).toBe(200)
    expect(fallback.body).toContain('<html lang="ht">')
    const page = resolveBlogPage("published", "fr", { blogsAdded: [{ id: "custom-id", slug: "published", title: "Published", excerpt: "Custom article", image: "https://example.com/legacy.jpg" }] })
    expect(blogCanonical(OFFICIAL, page)).toBe("https://inovdigitalservices.com/blog/published")
    expect(page.coverImage).toBe(DEFAULT_BLOG_COVER)
  })

  it("uses Vercel today and switches to the official domain without a code change", async () => {
    for (const [host, origin] of [["inov-digital-services.vercel.app", VERCEL], ["inovdigitalservices.com", OFFICIAL], ["www.inovdigitalservices.com", OFFICIAL], ["unknown.example", VERCEL]]) {
      const map = response()
      sitemapHandler(request(undefined, host), map)
      expect(map.body).toContain(`<loc>${origin}/devis</loc>`)
      const txt = response()
      robots(request(undefined, host), txt)
      expect(txt.body).toContain(`Sitemap: ${origin}/sitemap.xml`)
    }
    vi.stubGlobal("fetch", vi.fn((url) => Promise.resolve(fixture(String(url).endsWith("/settings") ? { settings: {} } : null))))
    const official = response()
    await blogShare(request("inov-digital-services", "www.inovdigitalservices.com"), official)
    expect(official.body).toContain('rel="canonical" href="https://inovdigitalservices.com/blog/inov-digital-services?lang=ht"')
  })
})
