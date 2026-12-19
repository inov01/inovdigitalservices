import { projectId, publicAnonKey } from "./supabaseConfig"
import { ensureStepUp } from "./stepup"

export type SiteContent = {
  /** language -> dotted dictionary path (e.g. "hero.ctaPricing", "services.cards.0.title") -> text */
  texts: Record<string, Record<string, string>>
  /** image key (see data/siteImages.ts) -> public image URL */
  images: Record<string, string>
}

export const EMPTY_CONTENT: SiteContent = { texts: {}, images: {} }
const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-df4bb120`

export async function fetchSiteContent(signal?: AbortSignal): Promise<SiteContent> {
  const res = await fetch(`${BASE}/site-content`, { signal, headers: { Authorization: `Bearer ${publicAnonKey}` } })
  if (!res.ok) return EMPTY_CONTENT
  const { content } = await res.json()
  return { texts: content?.texts ?? {}, images: content?.images ?? {} }
}

async function admin<T>(path: string, method: string, body: object): Promise<T> {
  await ensureStepUp(method)
  const { supabase } = await import("./supabaseClient")
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw new Error("Connectez-vous à l’administration.")
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { Authorization: `Bearer ${data.session.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const error = (await res.json().catch(() => null))?.error
    if (error === "verified_admin_mfa_required") throw new Error("Ouvrez une session admin avec la vérification en deux étapes.")
    if (res.status === 404) throw new Error("Le service de contenu n’est pas encore déployé.")
    throw new Error("L’enregistrement n’a pas abouti. Vérifiez les valeurs et réessayez.")
  }
  return res.json() as Promise<T>
}

export const saveSiteContent = (content: SiteContent) => admin<{ ok: boolean }>("/admin/site-content", "PUT", content)

export async function uploadSiteImage(file: File): Promise<string> {
  const { supabase } = await import("./supabaseClient")
  const target = await admin<{ path: string; token: string; bucket: string; publicUrl: string }>(
    "/admin/site-content/upload-url", "POST", { filename: file.name, size: file.size, type: file.type },
  )
  const { error } = await supabase.storage.from(target.bucket).uploadToSignedUrl(target.path, target.token, file, { contentType: file.type })
  if (error) throw new Error("L’envoi de l’image a échoué.")
  return target.publicUrl
}

type Node = Record<string, unknown> | unknown[]

/** Returns a copy of `dict` with each overridden dotted path replaced, only where a string already exists. */
export function applyTextOverrides<T>(dict: T, overrides: Record<string, string> | undefined): T {
  if (!overrides || !Object.keys(overrides).length) return dict
  const root = structuredClone(dict) as Node
  for (const [path, value] of Object.entries(overrides)) {
    const parts = path.split(".")
    let node: unknown = root
    for (const part of parts.slice(0, -1)) node = (node as Record<string, unknown> | undefined)?.[part]
    const last = parts[parts.length - 1]
    if (node && typeof node === "object" && typeof (node as Record<string, unknown>)[last] === "string") {
      ;(node as Record<string, unknown>)[last] = value
    }
  }
  return root as T
}

/** Flattens every string in the dictionary to { "dotted.path": text }. */
export function flattenTexts(dict: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> {
  if (typeof dict === "string") { out[prefix] = dict; return out }
  if (dict && typeof dict === "object") {
    for (const [key, value] of Object.entries(dict)) flattenTexts(value, prefix ? `${prefix}.${key}` : key, out)
  }
  return out
}
