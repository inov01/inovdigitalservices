import catalog from "./blogCatalog.json" with { type: "json" }

export const DEFAULT_BLOG_COVER = catalog.defaultCoverImage

export function blogCoverImage(slug) {
  const cover = Object.hasOwn(catalog.covers, slug) ? catalog.covers[slug].coverImage : null
  return cover === `/images/blog/${slug}.jpg` ? cover : DEFAULT_BLOG_COVER
}
