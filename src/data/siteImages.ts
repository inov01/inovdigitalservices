import logoLight from "../imports/logo.webp"
import logoDark from "../imports/logo_pour_fond_noir.webp"
import founderPhoto from "../imports/their_is_your_receipt__4_.webp"
import promoFlyer from "../imports/INOV_Digital_Services__4__png.webp"

// Site-wide images the admin can replace. The built-in file is the fallback, so
// deleting an override always restores the original. Keys are stored server-side.
export const SITE_IMAGES = [
  { key: "logoLight", label: "Logo (fond clair), en-tête et pages", src: logoLight },
  { key: "logoDark", label: "Logo (fond sombre), pied de page et chargement", src: logoDark },
  { key: "founderPhoto", label: "Photo du fondateur (À propos)", src: founderPhoto },
  { key: "promoFlyer", label: "Visuel de la promotion en ligne", src: promoFlyer },
] as const

export type SiteImageKey = (typeof SITE_IMAGES)[number]["key"]
export const SITE_IMAGE_DEFAULTS = Object.fromEntries(SITE_IMAGES.map((i) => [i.key, i.src])) as Record<SiteImageKey, string>
