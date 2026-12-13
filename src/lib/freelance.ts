import { supabase } from "./supabaseClient"
import { projectId } from "./supabaseConfig"
import { ensureStepUp } from "./stepup"

export type FreelanceStatus = "pending" | "approved" | "suspended" | "rejected"
export const FREELANCE_STATUS: Record<FreelanceStatus, string> = {
  pending: "En attente", approved: "Approuvé", suspended: "Suspendu", rejected: "Refusé",
}

export type FreelanceAccount = {
  status: FreelanceStatus | null
  terms: { version: string; body: string } | null
}

export type FreelanceProfile = {
  user_id: string
  display_name: string
  profession: string
  skills: string
  experience_years: number
  portfolio_links: string[]
  languages: string
  availability: string
  bio: string
  status: FreelanceStatus
  rate_bps: number | null
  terms_version: string
  terms_accepted_at: string
  freelance_reviews: {
    id: number
    status: FreelanceStatus
    note: string | null
    created_at: string
    email_state: "pending" | "sending" | "sent" | "failed"
  }[]
}

export type FreelanceAdminData = {
  settings: { active_terms_version: string | null; default_rate_bps: number | null }
  profiles: FreelanceProfile[]
  hasMore: boolean
}

export async function freelanceAdmin<T>(path: string, method = "GET", body?: object): Promise<T> {
  await ensureStepUp(method)
  const { data } = await supabase.auth.getSession()
  if (!data.session) throw new Error("Connectez-vous à l’administration.")
  const res = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-df4bb120/freelance-admin${path}`, {
    method,
    headers: { Authorization: `Bearer ${data.session.access_token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const error = (await res.json().catch(() => null))?.error
    if (error === "verified_admin_mfa_required") throw new Error("Ouvrez une session admin avec la vérification en deux étapes.")
    if (res.status === 404 || error === "freelance_migration_required") throw new Error("Le service freelance n’est pas encore configuré sur Supabase.")
    if (error === "freelance_conflict") throw new Error("Cette donnée existe déjà ou a changé. Actualisez avant de réessayer.")
    throw new Error("L’opération n’a pas abouti. Réessayez.")
  }
  return res.json() as Promise<T>
}

export function rateInBasisPoints(value: string) {
  const normalized = value.trim().replace(",", ".")
  if (!normalized) return null
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(normalized) || Number(normalized) > 100) {
    throw new Error("Saisissez un pourcentage de 0 à 100 avec deux décimales maximum.")
  }
  return Math.round(Number(normalized) * 100)
}
