import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { Ctx, useSettings } from "../context/AppSettings"
import { applyTextOverrides, EMPTY_CONTENT, fetchSiteContent, type SiteContent } from "../lib/siteContent"
import { SITE_IMAGE_DEFAULTS, type SiteImageKey } from "../data/siteImages"

const ContentCtx = createContext<SiteContent>(EMPTY_CONTENT)

/**
 * Applies the admin's text and image overrides on top of the built-in content.
 * Until (or unless) the overrides load, the original site renders unchanged.
 */
export default function SiteContentProvider({ children }: { children: ReactNode }) {
  const base = useSettings()
  const [content, setContent] = useState<SiteContent>(EMPTY_CONTENT)

  useEffect(() => {
    const controller = new AbortController()
    fetchSiteContent(controller.signal).then(setContent).catch(() => {})
    return () => controller.abort()
  }, [])

  const t = useMemo(() => applyTextOverrides(base.t, content.texts[base.lang]), [base.t, base.lang, content.texts])
  const value = useMemo(() => ({ ...base, t }), [base, t])

  return (
    <ContentCtx.Provider value={content}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </ContentCtx.Provider>
  )
}

/** Returns the admin-chosen image for `key`, or the built-in file. */
export function useSiteImage(key: SiteImageKey): string {
  return useContext(ContentCtx).images[key] ?? SITE_IMAGE_DEFAULTS[key]
}
