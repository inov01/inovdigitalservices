import { useEffect, useState, type FormEvent } from "react"
import { ExternalLink, Handshake } from "lucide-react"
import { freelanceAdmin, FREELANCE_STATUS, rateInBasisPoints, type FreelanceAdminData, type FreelanceProfile, type FreelanceStatus } from "../../lib/freelance"
import { btn, btnPrimary, card, input, ListSkeleton } from "./shared"
import InstructorAdmin from "./InstructorAdmin"

const statuses = Object.keys(FREELANCE_STATUS) as FreelanceStatus[]
const actions: Record<FreelanceStatus, { status: FreelanceStatus; label: string }[]> = {
  pending: [{ status: "approved", label: "Approuver" }, { status: "rejected", label: "Refuser" }],
  approved: [{ status: "suspended", label: "Suspendre" }],
  suspended: [{ status: "approved", label: "Réactiver" }],
  rejected: [{ status: "approved", label: "Approuver" }],
}
const deliveryLabels = { pending: "En attente", sending: "En cours", failed: "Échec", sent: "Envoyé" }

export default function FreelanceAdmin() {
  const [status, setStatus] = useState<FreelanceStatus>("pending")
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)
  const [data, setData] = useState<FreelanceAdminData | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    let active = true
    void freelanceAdmin<FreelanceAdminData>(`/applications?status=${status}&page=${page}`)
      .then((next) => { if (active) setData(next) })
      .catch((error: Error) => { if (active) { setData(null); setError(error.message) } })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [status, page, revision])

  function refresh() {
    setLoading(true)
    setError("")
    setRevision((n) => n + 1)
  }

  async function update(work: () => Promise<unknown>, success: string) {
    if (busy) return
    setError(""); setMessage(""); setBusy(true)
    try {
      await work()
      refresh()
      setMessage(success)
    } catch (error) {
      if (!(error instanceof Error && error.message === "STEP_UP_CANCELLED")) {
        setError(error instanceof Error ? error.message : "L’opération a échoué.")
      }
    } finally {
      setBusy(false)
    }
  }

  function submitReview(e: FormEvent<HTMLFormElement>, profile: FreelanceProfile) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const next = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ?? profile.status
    if (next !== profile.status && !window.confirm(`Confirmer le changement de statut pour ${profile.display_name} ?`)) return
    void update(() => freelanceAdmin(`/applications/${profile.user_id}`, "PATCH", {
      expected_status: profile.status, status: next,
      rate_bps: rateInBasisPoints(String(form.get("rate") ?? "")), note: String(form.get("note") ?? ""),
    }), "Candidature mise à jour.")
  }

  return (
    <section style={{ ...card, display: "grid", gap: 18, minWidth: 0 }}>
      <div>
        <h2 style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 18 }}><Handshake size={19} /> Comptes freelance</h2>
        <p className="mt-1 text-sm text-[var(--ds-text-muted)]">Candidatures privées aux missions INOV, indépendantes de la galerie publique.</p>
      </div>
      <InstructorAdmin invitationRevision={revision} />
      {error && <p role="alert" className="text-sm text-[var(--ds-danger)]">{error} <button type="button" style={btn} disabled={busy} onClick={refresh}>Actualiser</button></p>}
      {message && <p role="status" className="text-sm text-[var(--ds-success)]">{message}</p>}
      {loading && <ListSkeleton />}
      {!loading && data && (
        <>
          <details className="rounded-lg border border-[var(--ds-border)] p-3">
            <summary className="cursor-pointer text-sm font-bold">Conditions et taux par défaut</summary>
            <div className="mt-3 grid gap-4">
              <form className="grid gap-2" onSubmit={(e) => {
                e.preventDefault()
                const form = new FormData(e.currentTarget)
                if (!window.confirm("Publier cette version des conditions et l’appliquer aux nouvelles candidatures ?")) return
                void update(() => freelanceAdmin("/terms", "POST", { version: form.get("version"), body: form.get("body") }), "Conditions publiées.")
              }}>
                <p className="text-sm">Version active : <strong>{data.settings.active_terms_version ?? "Aucune — candidatures fermées"}</strong></p>
                <label className="grid gap-1 text-sm">Nouvelle version
                  <input name="version" style={input} required maxLength={40} pattern="[A-Za-z0-9._\-]+" placeholder="2026-01" />
                </label>
                <label className="grid gap-1 text-sm">Texte des conditions validé par INOV
                  <textarea name="body" style={input} required rows={5} maxLength={25000} />
                </label>
                <button type="submit" style={{ ...btn, justifySelf: "start" }} disabled={busy}>Publier les conditions</button>
              </form>
              <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => {
                e.preventDefault()
                const form = new FormData(e.currentTarget)
                void update(() => freelanceAdmin("/rate", "PUT", { rate_bps: rateInBasisPoints(String(form.get("rate") ?? "")) }), "Taux par défaut mis à jour.")
              }}>
                <label className="grid gap-1 text-sm">Taux par défaut (%) — facultatif
                  <input name="rate" style={input} inputMode="decimal" defaultValue={data.settings.default_rate_bps == null ? "" : data.settings.default_rate_bps / 100} />
                </label>
                <button type="submit" style={btn} disabled={busy}>Enregistrer le taux</button>
              </form>
            </div>
          </details>
          <label className="grid max-w-56 gap-1 text-sm">Filtrer par statut
            <select style={input} value={status} disabled={busy} onChange={(e) => {
              setLoading(true); setError(""); setPage(0); setStatus(e.target.value as FreelanceStatus)
            }}>
              {statuses.map((key) => <option key={key} value={key}>{FREELANCE_STATUS[key]}</option>)}
            </select>
          </label>
          {!data.profiles.length && <p className="text-sm text-[var(--ds-text-muted)]">Aucune candidature avec ce statut.</p>}
          {data.profiles.map((profile) => {
            const latest = profile.freelance_reviews[0]
            return (
              <article key={profile.user_id} className="min-w-0 rounded-lg border border-[var(--ds-border)] p-4">
                <h3 className="break-words font-extrabold">{profile.display_name} · {profile.profession}</h3>
                <p className="mb-3 text-xs text-[var(--ds-text-muted)]">Conditions {profile.terms_version} acceptées le {new Date(profile.terms_accepted_at).toLocaleDateString("fr-FR")}</p>
                <dl className="grid gap-1 text-sm wrap-anywhere">
                  <div><dt className="inline font-bold">Compétences : </dt><dd className="inline">{profile.skills}</dd></div>
                  <div><dt className="inline font-bold">Expérience : </dt><dd className="inline">{profile.experience_years} an(s)</dd></div>
                  <div><dt className="inline font-bold">Langues : </dt><dd className="inline">{profile.languages}</dd></div>
                  <div><dt className="inline font-bold">Disponibilité : </dt><dd className="inline">{profile.availability}</dd></div>
                  <div><dt className="inline font-bold">Bio : </dt><dd className="inline">{profile.bio}</dd></div>
                </dl>
                <ul className="my-3 flex flex-wrap gap-3">
                  {profile.portfolio_links.filter((url) => url.toLowerCase().startsWith("https://")).map((url, i) => (
                    <li key={i}><a className="inline-flex items-center gap-1 text-sm underline text-[var(--ds-accent-text)]" href={url} target="_blank" rel="noopener noreferrer">Portfolio {i + 1} <ExternalLink size={13} /></a></li>
                  ))}
                </ul>
                {profile.status === "approved" && <button type="button" style={btn} className="mb-3" disabled={busy} onClick={() => {
                  if (window.confirm(`Inviter ${profile.display_name} à candidater comme formateur ?`)) {
                    void update(() => freelanceAdmin(`/instructors/invite/${profile.user_id}`, "POST"), "Invitation ajoutée à l’espace du collaborateur.")
                  }
                }}>Inviter comme formateur</button>}
                <form className="grid gap-2" onSubmit={(e) => submitReview(e, profile)}>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="grid gap-1 text-sm">Taux personnalisé (%) — facultatif
                      <input name="rate" style={input} inputMode="decimal" defaultValue={profile.rate_bps == null ? "" : profile.rate_bps / 100} />
                    </label>
                    <label className="grid gap-1 text-sm">Note interne sur la décision — facultative
                      <input name="note" style={input} maxLength={1000} />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {actions[profile.status].map((action) => <button key={action.status} type="submit" value={action.status} style={btnPrimary} disabled={busy}>{action.label}</button>)}
                    <button type="submit" value={profile.status} style={btn} disabled={busy}>Enregistrer le taux seulement</button>
                  </div>
                </form>
                {latest && (
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer">Historique · dernier e-mail : {deliveryLabels[latest.email_state]}</summary>
                    <ul className="my-2 grid gap-1 wrap-anywhere">
                      {profile.freelance_reviews.map((entry) => (
                        <li key={entry.id}>{new Date(entry.created_at).toLocaleString("fr-FR")} · {FREELANCE_STATUS[entry.status]}{entry.note ? ` — ${entry.note}` : ""}</li>
                      ))}
                    </ul>
                    {["failed", "pending"].includes(latest.email_state) && (
                      <button type="button" style={btn} disabled={busy} onClick={() => void update(
                        () => freelanceAdmin(`/applications/${profile.user_id}/retry-email`, "POST"),
                        "Envoi demandé. L’état s’affiche dans l’historique.",
                      )}>Réessayer l’e-mail</button>
                    )}
                  </details>
                )}
              </article>
            )
          })}
          <div className="flex items-center gap-2 text-sm">
            <button type="button" style={btn} disabled={busy || page === 0} onClick={() => { setLoading(true); setPage(page - 1) }}>Précédent</button>
            <span>Page {page + 1}</span>
            <button type="button" style={btn} disabled={busy || !data.hasMore} onClick={() => { setLoading(true); setPage(page + 1) }}>Suivant</button>
          </div>
        </>
      )}
    </section>
  )
}
