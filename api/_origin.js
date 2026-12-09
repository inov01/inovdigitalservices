const OFFICIAL_HOST = "inovdigitalservices.com"
const FALLBACK_HOST = "inov-digital-services.vercel.app"

/** Public origin for the current request: official domain when it serves the site,
 *  otherwise the Vercel address that actually works. */
export function publicOrigin(req) {
  const host = String(req.headers.host || "").toLowerCase().split(":")[0]
  if (host === OFFICIAL_HOST || host === `www.${OFFICIAL_HOST}`) return `https://${OFFICIAL_HOST}`
  return `https://${/^[a-z0-9-]+\.vercel\.app$/.test(host) ? host : FALLBACK_HOST}`
}
