import catalog from "./blogCatalog.json" with { type: "json" }
import { blogCoverImage, DEFAULT_BLOG_COVER } from "./blogCovers.js"

export const DEFAULT_LANG = "en"
export const BLOG_LANGS = Object.keys(catalog.summaries)
export const blogPath = (id) => `/blog/${Object.hasOwn(catalog.slugs, id) ? catalog.slugs[id] : id}`
export const localizedUrl = (origin, path, lang) => `${origin}${path}?lang=${lang}`
export const languagesFor = (id) => BLOG_LANGS.filter((lang) => catalog.summaries[lang].some((a) => a.id === id))

export function resolveBlogPage(slug, requestedLang, settings) {
  const lang = BLOG_LANGS.includes(requestedLang) ? requestedLang : DEFAULT_LANG
  if (!slug) return { ...catalog.ui[lang], type: "website", path: "/blog", title: catalog.ui[lang].title, excerpt: catalog.ui[lang].sub, lang, langs: BLOG_LANGS, coverImage: DEFAULT_BLOG_COVER }

  const id = Object.entries(catalog.slugs).find(([, mapped]) => mapped === slug)?.[0] ?? slug
  if (settings?.blogsRemoved?.includes(id)) return null
  const available = languagesFor(id)
  const actualLang = available.includes(lang) ? lang : available[0]
  const article = actualLang && catalog.summaries[actualLang].find((a) => a.id === id)
  if (article) {
    const path = blogPath(id)
    return { ...article, type: "article", path, lang: actualLang, langs: available, coverImage: blogCoverImage(path.slice("/blog/".length)) }
  }
  const custom = settings?.blogsAdded?.find((a) => (a.slug || a.id) === slug || a.id === slug)
  if (!custom) return null
  const customSlug = custom.slug || custom.id
  return { title: custom.title, excerpt: custom.excerpt, type: "article", path: `/blog/${customSlug}`, coverImage: blogCoverImage(customSlug), langs: [] }
}

export function blogCanonical(origin, page) {
  return page.lang ? localizedUrl(origin, page.path, page.lang) : `${origin}${page.path}`
}
