import { useState, useEffect, useRef, type ReactNode } from "react"
import { EAGER, getDict, loadDict, isLang, type Lang, type Dict } from "../i18n/translations"
import { Ctx, CURRENCIES, FALLBACK_RATES, LANG_DEFAULT_CURRENCY, RTL_LANGS, type CurrencyCode } from "./AppSettings"
import { REGIONS, regionForCountry, type RegionCode } from "../data/regions"
import { applySeo } from "../lib/seo"

function stored(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}

function query() {
  return new URLSearchParams(typeof window === "undefined" ? "" : window.location.search)
}

function isCurrency(value: string | null): value is CurrencyCode {
  return !!value && Object.prototype.hasOwnProperty.call(CURRENCIES, value)
}

function isRegion(value: string | null): value is RegionCode {
  return !!value && Object.prototype.hasOwnProperty.call(REGIONS, value)
}

function normalizeCountry(value: unknown) {
  return typeof value === "string" && /^[A-Za-z]{2}$/.test(value) ? value.toUpperCase() : ""
}

function localCountry() {
  try {
    if (Intl.DateTimeFormat().resolvedOptions().timeZone === "America/Port-au-Prince") return "HT"
    return normalizeCountry(new Intl.Locale(navigator.language).region)
  } catch { return "" }
}

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const fromUrl = query().get("lang")
    const saved = stored("inov-lang")
    return isLang(fromUrl) ? fromUrl : isLang(saved) ? saved : "en"
  })
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const fromUrl = query().get("currency")
    const fromRegion = query().get("region")
    const saved = stored("inov-currency")
    if (isCurrency(fromUrl)) return fromUrl
    if (isRegion(fromRegion)) return REGIONS[fromRegion].currency
    return isCurrency(saved) ? saved : "USD"
  })
  const [t, setT] = useState<Dict>(() => getDict(lang) ?? EAGER.fr!)
  const [rates, setRates] = useState<Record<CurrencyCode, number>>(FALLBACK_RATES)
  const [region, setRegionState] = useState<RegionCode>(() => {
    const fromUrl = query().get("region")
    const saved = stored("inov-region")
    return isRegion(fromUrl) ? fromUrl : isRegion(saved) ? saved : "OTHER"
  })
  const [country, setCountry] = useState(() => normalizeCountry(query().get("country")) || normalizeCountry(stored("inov-country")) || localCountry())
  const startingCountry = useRef(country)
  const manual = useRef({
    region: isRegion(query().get("region")) || stored("inov-region-set") === "1",
    currency: isCurrency(query().get("currency")) || isRegion(query().get("region")) || stored("inov-currency-set") === "1",
    lang: isLang(query().get("lang")) || isLang(stored("inov-lang")),
  })

  // A dedicated share link carrying ?region= / ?currency= counts as an explicit
  // choice: persist it and set the "chosen" flags so auto-detection never
  // overrides the country/currency the admin baked into the link.
  useEffect(() => {
    if (typeof window === "undefined") return
    const q = new URLSearchParams(window.location.search)
    const urlRegion = q.get("region")
    const urlCur = q.get("currency")
    try {
      if (isRegion(urlRegion)) {
        localStorage.setItem("inov-region", urlRegion)
        localStorage.setItem("inov-region-set", "1")
        if (!isCurrency(urlCur)) localStorage.setItem("inov-currency", REGIONS[urlRegion].currency)
        localStorage.setItem("inov-currency-set", "1")
      }
      if (isCurrency(urlCur)) {
        localStorage.setItem("inov-currency", urlCur)
        localStorage.setItem("inov-currency-set", "1")
      }
    } catch {}
  }, [])

  function setRegion(r: RegionCode) {
    manual.current.region = true
    manual.current.currency = true
    setRegionState(r)
    try {
      localStorage.setItem("inov-region", r)
      localStorage.setItem("inov-region-set", "1")
    } catch {}
    // A manual region change also switches to that region's natural currency,
    // and counts as an explicit choice so auto-detection won't override it.
    const cur = REGIONS[r].currency
    setCurrencyState(cur)
    try {
      localStorage.setItem("inov-currency", cur)
      localStorage.setItem("inov-currency-set", "1")
    } catch {}
  }

  function setLang(l: Lang) {
    manual.current.lang = true
    setLangState(l)
    try { localStorage.setItem("inov-lang", l) } catch {}
    // Reflect the language in the URL (?lang=xx) so it stays shareable and the
    // canonical/hreflang for this view is accurate. replaceState = no history spam.
    try {
      const url = new URL(window.location.href)
      url.searchParams.set("lang", l)
      window.history.replaceState(window.history.state, "", url)
    } catch {}
    // Suggest the currency naturally tied to the chosen language, but never
    // override a currency the user has explicitly picked themselves.
    if (manual.current.currency) return
    const suggested = LANG_DEFAULT_CURRENCY[l]
    if (suggested) setCurrencyState(suggested)
  }
  function setCurrency(c: CurrencyCode) {
    manual.current.currency = true
    setCurrencyState(c)
    try {
      localStorage.setItem("inov-currency", c)
      localStorage.setItem("inov-currency-set", "1")
    } catch {}
  }

  // Load the active dictionary, synchronously for eager languages, otherwise
  // dynamically import the leaf module and swap it in (FR shows meanwhile).
  useEffect(() => {
    let cancelled = false
    const ready = getDict(lang)
    if (ready) {
      setT(ready)
      return
    }
    loadDict(lang).then((d) => { if (!cancelled) setT(d) }).catch(() => {})
    return () => { cancelled = true }
  }, [lang])

  // Keep the document's language + text direction in sync with the active language.
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang
      document.documentElement.dir = RTL_LANGS.includes(lang) ? "rtl" : "ltr"
    }
    // Keep <title> + meta description in sync with the active language (SEO).
    applySeo(lang)
  }, [lang])

  // Fetch the day's exchange rates (free, no key); fall back silently on failure.
  // Deferred until after mount + aborted on timeout so the pending request never
  // stalls the initial render/instrumentation window.
  useEffect(() => {
    const controller = new AbortController()
    const abortTimer = setTimeout(() => controller.abort(), 6000)
    const startTimer = setTimeout(() => {
      fetch("https://open.er-api.com/v6/latest/USD", { signal: controller.signal })
        .then((r) => r.json())
        .then((d) => {
          if (!d || !d.rates) return
          const next = { ...FALLBACK_RATES }
          ;(Object.keys(CURRENCIES) as CurrencyCode[]).forEach((c) => {
            const rate = d.rates[c]
            if (c !== "USD" && typeof rate === "number" && Number.isFinite(rate) && rate > 0) next[c] = rate
          })
          setRates(next)
        })
        .catch(() => {})
    }, 800)
    return () => {
      clearTimeout(startTimer)
      clearTimeout(abortTimer)
      controller.abort()
    }
  }, [])

  // One resolution serves both currency suggestions and the phone dial code.
  // Only use the IP service if URL, storage and local browser clues are missing.
  useEffect(() => {
    function applyCountry(cc: string) {
      if (!cc) return
      setCountry(cc)
      const r = regionForCountry(cc)
      try { localStorage.setItem("inov-country", cc) } catch {}
      if (!manual.current.region && !manual.current.currency) {
        const cur = REGIONS[r].currency
        setRegionState(r)
        setCurrencyState(cur)
        try {
          localStorage.setItem("inov-region", r)
          localStorage.setItem("inov-currency", cur)
        } catch {}
      }
      if (r === "HT" && !manual.current.lang) setLangState("fr")
    }

    if (startingCountry.current) {
      applyCountry(startingCountry.current)
      return
    }

    const controller = new AbortController()
    const abortTimer = setTimeout(() => controller.abort(), 6000)
    const startTimer = setTimeout(() => {
      fetch("https://ipapi.co/json/", { signal: controller.signal })
        .then((r) => r.ok ? r.json() : null)
        .then((data) => { if (!controller.signal.aborted) applyCountry(normalizeCountry(data?.country_code)) })
        .catch(() => {})
        .finally(() => clearTimeout(abortTimer))
    }, 800)
    return () => {
      clearTimeout(startTimer)
      clearTimeout(abortTimer)
      controller.abort()
    }
  }, [])

  function fmt(usd: number) {
    const c = CURRENCIES[currency]
    const val = Math.round(usd * (rates[currency] ?? 1))
    return `${val.toLocaleString(c.locale)} ${c.symbol}`
  }

  // One base price for everyone: budgets are served by the Essentiel / Standard /
  // Premium formulas, not by a regional discount.
  function priceFor(usd: number) {
    return Math.round(usd)
  }

  // Revision terms, like USD base prices, are identical in every region.
  function revisionDaysFor(days: number) {
    return Math.max(1, Math.round(days))
  }

  function revisionsFor(revisions: number) {
    return Math.max(1, Math.round(revisions))
  }

  return (
    <Ctx.Provider value={{ lang, setLang, t, currency, setCurrency, rates, fmt, region, setRegion, country, priceFor, revisionDaysFor, revisionsFor }}>
      {children}
    </Ctx.Provider>
  )
}
