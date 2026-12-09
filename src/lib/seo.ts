import type { Lang } from "../i18n/translations"

import { siteOrigin } from "./site"

function canonicalUrl(value: string) {
  const origin = siteOrigin()
  const { pathname, search } = new URL(value, origin)
  return `${origin}${pathname}${search}`
}

function setRobots(value: string) {
  setMeta('meta[name="robots"]', "content", value)
}

export function setNoIndex() { setRobots("noindex, follow") }

// Per-language <title> + meta description. Google renders JS, so updating these
// on language change genuinely helps international SEO. Keep titles < 60 chars
// and descriptions < 160 chars.
const SEO: Record<Lang, { title: string; description: string; locale: string }> = {
  fr: {
    title: "INOV Digital Services, Branding, Logos & Design",
    description: "Studio de branding en Haïti : logos, packaging, affiches, motion design et design web & UI/UX.",
    locale: "fr_FR",
  },
  en: {
    title: "INOV Digital Services, Branding, Logos & Design",
    description: "Branding studio: logos, packaging, posters, motion design and web & UI/UX design.",
    locale: "en_US",
  },
  es: {
    title: "INOV Digital Services, Branding, Logos y Diseño",
    description: "Estudio de branding: logos, packaging, afiches, motion design y diseño web y UI/UX.",
    locale: "es_ES",
  },
  ht: {
    title: "INOV Digital Services, Branding, Logo & Design",
    description: "Estidyo branding an Ayiti: logo, anbalaj, afich, motion design ak design web & UI/UX.",
    locale: "ht_HT",
  },
  pt: {
    title: "INOV Digital Services, Branding, Logos e Design",
    description: "Estúdio de branding: logos, embalagens, cartazes, motion design e design web e UI/UX.",
    locale: "pt_BR",
  },
  it: {
    title: "INOV Digital Services, Branding, Loghi e Design",
    description: "Studio di branding: loghi, packaging, manifesti, motion design e web & UI/UX design.",
    locale: "it_IT",
  },
  de: {
    title: "INOV Digital Services, Branding, Logos & Design",
    description: "Branding-Studio: Logos, Verpackung, Poster, Motion Design und Web- & UI/UX-Design.",
    locale: "de_DE",
  },
  ar: {
    title: "INOV Digital Services, علامات تجارية وشعارات وتصميم",
    description: "استوديو علامات تجارية: شعارات، تغليف، ملصقات، موشن ديزاين وتصميم ويب وواجهات UI/UX.",
    locale: "ar_AE",
  },
}

function setMeta(selector: string, attr: "content", value: string) {
  const el = document.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

const ALL_LANGS: Lang[] = ["fr", "en", "es", "ht", "pt", "it", "de", "ar"]

// The x-default / canonical fallback language (matches the app's default state).
const DEFAULT_LANG: Lang = "en"

/** Distinct, crawlable URL for a language: origin + "/?lang=xx".
 *  Query-param URLs need no server rewrite, "/" always serves index.html and
 *  the app reads ?lang on load, so hreflang points at URLs that truly resolve. */
function urlForLang(origin: string, l: Lang) {
  return `${origin}/?lang=${l}`
}

function setLink(rel: string, href: string, hreflang?: string) {
  const link = document.createElement("link")
  link.rel = rel
  if (hreflang) link.hreflang = hreflang
  link.href = href
  document.head.appendChild(link)
}

function syncHreflang(lang: Lang) {
  if (typeof document === "undefined") return
  const origin = siteOrigin()
  // Remove any previously injected alternates + canonical so re-runs stay clean.
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove())
  document.querySelectorAll('link[rel="canonical"]').forEach(el => el.remove())

  // Canonical points at the current language's distinct URL.
  setLink("canonical", urlForLang(origin, lang))

  ALL_LANGS.forEach(l => setLink("alternate", urlForLang(origin, l), l))
  setLink("alternate", urlForLang(origin, DEFAULT_LANG), "x-default")
}

/** Update the document title + meta/OG/Twitter + canonical/hreflang for the active language.
 *  Only runs on the home route, page-level routes (blog article, legal…) own their
 *  own meta via applyPageMeta and must not be clobbered when the language changes. */
export function applySeo(lang: Lang) {
  if (typeof document === "undefined") return
  if (window.location.pathname !== "/") return
  const s = SEO[lang] ?? SEO.fr
  const origin = window.location.origin
  const img = `${origin}/og-image.png`
  setRobots("index, follow")
  document.title = s.title
  setMeta('meta[name="description"]', "content", s.description)
  setMeta('meta[property="og:type"]', "content", "website")
  setMeta('meta[property="og:title"]', "content", s.title)
  setMeta('meta[property="og:description"]', "content", s.description)
  setMeta('meta[property="og:locale"]', "content", s.locale)
  setMeta('meta[property="og:url"]', "content", urlForLang(origin, lang))
  setMeta('meta[property="og:image"]', "content", img)
  setMeta('meta[name="twitter:title"]', "content", s.title)
  setMeta('meta[name="twitter:description"]', "content", s.description)
  setMeta('meta[name="twitter:image"]', "content", img)
  syncHreflang(lang)
}

/** Set title + OG/Twitter meta + canonical for a specific page (article, list, legal).
 *  Crawlers that don't run JS (WhatsApp/Facebook) read the static index.html defaults;
 *  this benefits Google and JS-aware share flows, and keeps the browser tab correct. */
export function applyPageMeta(opts: { title: string; description: string; url?: string; image?: string; type?: string; alternatesBase?: string; alternates?: Lang[]; lang?: Lang }) {
  if (typeof document === "undefined") return
  const origin = siteOrigin()
  const url = canonicalUrl(opts.url ?? (window.location.pathname + window.location.search))
  const image = new URL(opts.image || "/og-image.png", origin).href
  setRobots("index, follow")
  document.title = opts.title
  setMeta('meta[name="description"]', "content", opts.description)
  setMeta('meta[property="og:type"]', "content", opts.type ?? "article")
  setMeta('meta[property="og:title"]', "content", opts.title)
  setMeta('meta[property="og:description"]', "content", opts.description)
  if (opts.lang) setMeta('meta[property="og:locale"]', "content", SEO[opts.lang].locale)
  setMeta('meta[property="og:url"]', "content", url)
  setMeta('meta[property="og:image"]', "content", image)
  setMeta('meta[name="twitter:title"]', "content", opts.title)
  setMeta('meta[name="twitter:description"]', "content", opts.description)
  setMeta('meta[name="twitter:image"]', "content", image)

  document.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove())
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
  const link = document.createElement("link")
  link.rel = "canonical"
  link.href = url
  document.head.appendChild(link)

  // Per-language alternates for pages that exist in every language via ?lang=xx
  // (the SPA reads ?lang on load). Matches the static hreflang in public/blog/*.
  if (opts.alternatesBase) {
    const base = canonicalUrl(opts.alternatesBase)
    const langs = opts.alternates ?? ALL_LANGS
    langs.forEach((l) => setLink("alternate", `${base}?lang=${l}`, l))
    if (langs.length) setLink("alternate", `${base}?lang=${langs.includes(DEFAULT_LANG) ? DEFAULT_LANG : langs[0]}`, "x-default")
  }
}
