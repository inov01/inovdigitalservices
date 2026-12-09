import catalog from "../src/data/blogCatalog.json" with { type: "json" }
import { BLOG_LANGS, DEFAULT_LANG, blogPath, languagesFor, localizedUrl } from "../src/data/blogSeo.js"

export function sitemap(origin) {
  const urls = []
  function addLocalized(path, languages = BLOG_LANGS) {
    const alternates = languages.map((lang) => [lang, localizedUrl(origin, path, lang)])
    const xDefault = languages.includes(DEFAULT_LANG) ? DEFAULT_LANG : languages[0]
    const links = [...alternates, ["x-default", localizedUrl(origin, path, xDefault)]]
      .map(([lang, url]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${url}" />`).join("\n")
    for (const [, url] of alternates) urls.push(`  <url>\n    <loc>${url}</loc>\n${links}\n  </url>`)
  }
  addLocalized("/")
  addLocalized("/blog")
  for (const route of ["/devis", "/designer", "/formation", "/a-propos", "/collaborateur", "/mentions-legales", "/confidentialite"]) {
    urls.push(`  <url><loc>${origin}${route}</loc></url>`)
  }
  const ids = new Set(Object.values(catalog.summaries).flatMap((entries) => entries.map((a) => a.id)))
  for (const id of ids) addLocalized(blogPath(id), languagesFor(id))
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`
}
