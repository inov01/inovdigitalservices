import { useEffect, useState, type FormEvent } from "react"
import { supabase } from "../lib/supabaseClient"
import { FREELANCE_STATUS, type FreelanceStatus } from "../lib/freelance"

type Account = {
  status: "invited" | FreelanceStatus
  terms: { version: string; body: string; accepted: boolean } | null
}

const field = "w-full rounded-lg border border-[var(--ds-border)] bg-[var(--ds-bg)] p-2"

export default function InstructorAccount({ standalone = false }: { standalone?: boolean }) {
  const [account, setAccount] = useState<Account | null>(null)
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    let active = true
    void supabase.rpc("get_instructor_account").then(({ data, error }) => {
      if (active && !error) setAccount(data as Account | null)
    })
    return () => { active = false }
  }, [revision])

  async function save(e: FormEvent<HTMLFormElement>, termsVersion?: string) {
    e.preventDefault()
    if (busy) return
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError("")
    setMessage("")
    try {
      const { error } = termsVersion
        ? await supabase.rpc("accept_instructor_terms", { p_version: termsVersion })
        : await supabase.rpc("submit_instructor_application", {
          p_topic: String(form.get("topic") ?? "").trim(),
          p_experience: String(form.get("experience") ?? "").trim(),
          p_example_url: String(form.get("example") ?? "").trim(),
        })
      if (error) throw error
      setMessage(termsVersion ? "Contrat accepté." : "Candidature envoyée.")
      setAccount((previous) => !previous ? previous : termsVersion && previous.terms
        ? { ...previous, terms: { ...previous.terms, accepted: true } }
        : { ...previous, status: "pending" })
    } catch {
      setError("L’action n’a pas abouti. Vérifiez vos informations et réessayez.")
    } finally {
      setBusy(false)
      setRevision((n) => n + 1)
    }
  }

  if (!account) return null
  const { status, terms } = account
  return (
    <div className={standalone ? "grid gap-3" : "mt-5 grid gap-3 border-t border-[var(--ds-border)] pt-5"}>
      <h3 className="font-extrabold">Mon espace formateur</h3>
      <p className="text-sm">Statut : <strong>{status === "invited" ? "Invité à candidater" : FREELANCE_STATUS[status]}</strong></p>
      {status === "invited" && (
        <form className="grid max-w-xl gap-3 text-sm" onSubmit={(e) => void save(e)}>
          <label className="grid gap-1">Sujet envisagé<input className={field} name="topic" required minLength={3} maxLength={250} /></label>
          <label className="grid gap-1">Votre expérience<textarea className={field} name="experience" required minLength={10} maxLength={2000} rows={3} /></label>
          <label className="grid gap-1">Exemple de contenu (lien HTTPS)<input className={field} name="example" type="url" pattern="https://.+" required maxLength={500} /></label>
          <button className="btn-orange justify-self-start" disabled={busy || !!message}>Envoyer ma candidature</button>
        </form>
      )}
      {status === "approved" && (!terms
        ? <p className="text-sm">Le contrat est en préparation. Les ventes ne sont pas encore ouvertes.</p>
        : <form className="grid gap-2 text-sm" onSubmit={(e) => void save(e, terms.version)}>
            <details><summary className="cursor-pointer font-bold">Contrat formateur · {terms.version}</summary>
              <div className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap wrap-anywhere">{terms.body}</div>
            </details>
            {terms.accepted ? <p>Contrat accepté. Les ventes ne sont pas encore ouvertes.</p> : <>
              <label><input type="checkbox" required className="mr-2" /> Je confirme avoir lu et accepter cette version du contrat.</label>
              <button className="btn-orange justify-self-start" disabled={busy}>Accepter le contrat</button>
            </>}
          </form>)}
      {message && <p role="status" className="text-sm">{message}</p>}
      {error && <p role="alert" className="text-sm">{error}</p>}
    </div>
  )
}
