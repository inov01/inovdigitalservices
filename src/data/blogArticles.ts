import type { Lang } from "../i18n/translations"
import catalog from "./blogCatalog.json"

export type ArticleSummary = {
  id: string
  tag: string
  read: number
  title: string
  excerpt: string
}
export type Article = ArticleSummary & { body: string[] }

export const ARTICLES: Record<Lang, ArticleSummary[]> = catalog.summaries
export const ARTICLE_SLUG: Record<string, string> = catalog.slugs
export const ARTICLE_IMAGE: Record<string, { url: string; alt: string }> = catalog.images
export const UI = catalog.ui
export const SLUG_TO_ID = new Map(Object.entries(ARTICLE_SLUG).map(([id, slug]) => [slug, id]))

export function articleLocales(id: string) {
  return (Object.keys(ARTICLES) as Lang[]).filter((lang) => ARTICLES[lang].some((a) => a.id === id))
}

const load: Record<Lang, () => Promise<{ default: Record<string, string[]> }>> = {
  fr: () => import("./blog/fr.json"),
  en: () => import("./blog/en.json"),
  es: () => import("./blog/es.json"),
  ht: () => import("./blog/ht.json"),
  pt: () => import("./blog/pt.json"),
  it: () => import("./blog/it.json"),
  de: () => import("./blog/de.json"),
  ar: () => import("./blog/ar.json"),
}

export async function loadArticleBodies(lang: Lang) {
  return (await load[lang]()).default
}
