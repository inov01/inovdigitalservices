import { useEffect, useState, type FormEvent } from "react"
import { freelanceAdmin, FREELANCE_STATUS, type FreelanceStatus } from "../../lib/freelance"
import { btn, input } from "./shared"
import { describeApplication } from "../../lib/instructorApplication"

const labels = { invited: "Invité", ...FREELANCE_STATUS }
type Status = keyof typeof labels
type Profile = {
  user_id: string; status: Status; topic: string | null; experience: string | null; example_url: string | null
  details: Record<string, unknown> | null
  freelance_profiles: { display_name: string } | null
}
type Data = {
  settings: { default_rate_bps: number; active_terms_version: string | null }
  profiles: Profile[]
  hasMore: boolean
}
const decisions: Record<Status, { status: FreelanceStatus; label: string }[]> = {
  invited: [],
  pending: [{ status: "approved", label: "Approuver" }, { status: "rejected", label: "Refuser" }],
  approved: [{ status: "suspended", label: "Suspendre" }],
  suspended: [{ status: "approved", label: "Réactiver" }],
  rejected: [{ status: "approved", label: "Approuver" }],
}

export default function InstructorAdmin({ invitationRevision }: { invitationRevision: number }) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<Status>("pending")
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    let active = true
    void freelanceAdmin<Data>(`/instructors?status=${status}&page=${page}`)
      .then((result) => { if (active) setData(result) })
      .catch((e: Error) => { if (active) setError(e.message) })
    return () => { active = false }
  }, [open, status, page, revision, invitationRevision])

  async function save(path: string, method: "POST" | "PATCH", body: object, success: string) {
    if (busy) return
    setBusy(true); setError(""); setMessage("")
    try {
      await freelanceAdmin(`/instructors${path}`, method, body)
      setData(null); setRevision((n) => n + 1); setMessage(success)
    } catch (e) {
      if (e instanceof Error && e.message !== "STEP_UP_CANCELLED") setError(e.message)
    } finally { setBusy(false) }
  }

  function review(e: FormEvent<HTMLFormElement>, profile: Profile) {
    e.preventDefault()
    const next = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value")
    if (!next || !window.confirm("Confirmer cette décision ?")) return
    void save(`/reviews/${profile.user_id}`, "PATCH", {
      status: next, expected_status: profile.status, note: new FormData(e.currentTarget).get("note"),
    }, "Décision enregistrée.")
  }

  return (
    <details className="rounded-lg border border-[var(--ds-border)] p-3" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer font-extrabold">Formateurs · pilote sur invitation</summary>
      <div className="mt-3 grid gap-3 text-sm">
        <p>Invite un collaborateur depuis sa fiche approuvée. La candidature et la décision sont visibles dans son compte.</p>
        {error && <p role="alert">{error} <button type="button" style={btn} onClick={() => { setError(""); setRevision((n) => n + 1) }}>Actualiser</button></p>}
        {message && <p role="status">{message}</p>}
        {data && <>
          <p>Part formateur par défaut : <strong>{data.settings.default_rate_bps / 100} %</strong> · Achats non activés</p>
          <details>
            <summary className="cursor-pointer">Contrat actif : {data.settings.active_terms_version ?? "aucun"}</summary>
            <form className="mt-2 grid max-w-xl gap-2" onSubmit={(e) => {
              e.preventDefault()
              const form = new FormData(e.currentTarget)
              if (window.confirm("Publier cette version définitive et demander une nouvelle acceptation ?")) {
                void save("/terms", "POST", { version: form.get("version"), body: form.get("body") }, "Contrat publié.")
              }
            }}>
              <label className="grid gap-1">Nouvelle version<input name="version" style={input} required maxLength={40} /></label>
              <label className="grid gap-1">Contrat relu et validé<textarea name="body" style={input} required rows={5} maxLength={25000} /></label>
              <button style={btn} disabled={busy}>Publier le contrat</button>
            </form>
          </details>
        </>}
        <label className="grid max-w-56 gap-1">Statut
          <select style={input} value={status} disabled={busy} onChange={(e) => {
            setData(null); setError(""); setPage(0); setStatus(e.target.value as Status)
          }}>
            {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        {!data && open && !error && <p role="status">Chargement des candidatures…</p>}
        {data?.profiles.length === 0 && <p>Aucun dossier avec ce statut.</p>}
        {data?.profiles.map((profile) => (
          <article key={profile.user_id} className="grid gap-2 rounded-lg border border-[var(--ds-border)] p-3 wrap-anywhere">
            <h3 className="font-bold">{profile.freelance_profiles?.display_name ?? "Collaborateur"}</h3>
            {profile.topic && <p>Sujet : {profile.topic}</p>}
            {profile.experience && <p>Expérience : {profile.experience}</p>}
            {describeApplication(profile.details).length > 0 && (
              <dl className="m-0 grid gap-1">
                {describeApplication(profile.details).map(([label, value]) => (
                  <div key={label}><dt className="inline font-semibold">{label} : </dt><dd className="m-0 inline whitespace-pre-wrap">{value}</dd></div>
                ))}
              </dl>
            )}
            {profile.example_url?.startsWith("https://") && <a className="underline" href={profile.example_url} target="_blank" rel="noopener noreferrer">Consulter l’exemple</a>}
            {decisions[profile.status].length > 0 && <form className="grid gap-2" onSubmit={(e) => review(e, profile)}>
              <label className="grid gap-1">Note interne<input name="note" style={input} maxLength={1000} /></label>
              <div className="flex flex-wrap gap-2">{decisions[profile.status].map((action) =>
                <button key={action.status} value={action.status} style={btn} disabled={busy}>{action.label}</button>
              )}</div>
            </form>}
          </article>
        ))}
        {data && <div className="flex items-center gap-2">
          <button type="button" style={btn} disabled={!page || busy} onClick={() => { setData(null); setPage(page - 1) }}>Précédent</button>
          <span>Page {page + 1}</span>
          <button type="button" style={btn} disabled={!data.hasMore || busy} onClick={() => { setData(null); setPage(page + 1) }}>Suivant</button>
        </div>}
      </div>
    </details>
  )
}
