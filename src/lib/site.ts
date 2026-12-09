export const OFFICIAL_HOST = "inovdigitalservices.com"
export const FALLBACK_ORIGIN = "https://inov-digital-services.vercel.app"

/** Public origin for links generated in the browser. Real site hosts stay as visited,
 *  while localhost and editor previews fall back to the working Vercel address. */
export function siteOrigin() {
  if (typeof window === "undefined") return FALLBACK_ORIGIN
  const host = window.location.hostname
  if (host === OFFICIAL_HOST) return window.location.origin
  if (host === `www.${OFFICIAL_HOST}`) return `https://${OFFICIAL_HOST}`
  return /^[a-z0-9-]+\.vercel\.app$/.test(host) ? window.location.origin : FALLBACK_ORIGIN
}
