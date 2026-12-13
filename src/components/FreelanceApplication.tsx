import { useEffect, useState, type FormEvent } from "react"
import { Link } from "react-router"
import { Handshake } from "lucide-react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "../lib/supabaseClient"
import { FREELANCE_STATUS, type FreelanceAccount } from "../lib/freelance"

const input = "mt-1 w-full rounded-lg border border-[var(--ds-border)] bg-[var(--ds-bg)] px-3 py-2 text-[var(--ds-text)]"

export default function FreelanceApplication() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) { setSession(next); setReady(true) }
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  return (
    <section id="missions-inov" aria-labelledby="freelance-title" className="card mb-10 scroll-mt-28 p-5 sm:p-7" lang="fr">
      <div className="mb-2 flex items-center gap-2.5">
        <Handshake size={22} className="text-[var(--ds-accent-text)]" aria-hidden="true" />
        <h2 id="freelance-title" className="text-xl font-extrabold">Travailler sur des missions INOV</h2>
      </div>
      <p className="mb-4 text-sm leading-relaxed text-[var(--ds-text-sec)]">
        Candidatez au réseau de production d’INOV. Votre dossier reste privé et ne publie pas de fiche dans la galerie.
      </p>
      {!ready ? <p role="status">Chargement…</p> : !session ? (
        <Link to="/compte" className="btn-orange">Se connecter ou créer un compte</Link>
      ) : (
        <Applicant key={session.user.id} verified={Boolean(session.user.email_confirmed_at)} />
      )}
    </section>
  )
}

function Applicant({ verified }: { verified: boolean }) {
  const [account, setAccount] = useState<FreelanceAccount | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    void supabase.rpc("get_freelance_account").then(({ data, error }) => {
      if (!active) return
      setUnavailable(Boolean(error || !data))
      if (data) setAccount(data as FreelanceAccount)
    })
    return () => { active = false }
  }, [revision])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!account?.terms || busy) return
    const form = new FormData(event.currentTarget)
    const value = (field: string) => String(form.get(field) ?? "").trim()
    setBusy(true)
    setError("")
    try {
      const { error } = await supabase.rpc("submit_freelance_application", { application: {
        display_name: value("display_name"), profession: value("profession"), skills: value("skills"),
        experience_years: value("experience_years"), portfolio_links: value("portfolio").split(/\r?\n/).map((url) => url.trim()).filter(Boolean),
        languages: value("languages"), availability: value("availability"), bio: value("bio"),
        terms_version: account.terms.version, accepted: form.has("accepted"),
      } })
      if (!error) setAccount({ ...account, status: "pending" })
      else if (error.code === "23505" || error.message === "current_terms_required") {
        setError("La candidature ou les conditions ont changé. Vérifiez les informations chargées avant de réessayer.")
        setRevision((n) => n + 1)
      } else if (error.message === "invalid_portfolio") {
        setError("Indiquez entre un et cinq liens de portfolio commençant par https://, un par ligne.")
      } else if (error.code === "42501") {
        setError("Confirmez votre adresse e-mail pour déposer la candidature.")
      } else setError("La candidature n’a pas été envoyée. Vérifiez les champs et réessayez.")
    } catch {
      setError("La candidature n’a pas été envoyée. Réessayez.")
    } finally {
      setBusy(false)
    }
  }

  if (unavailable) return <p role="status">Le service de candidature n’est pas disponible pour le moment.</p>
  if (!account) return <p role="status">Chargement…</p>
  if (account.status) return <p role="status" className="text-sm">Statut de votre candidature : <strong>{FREELANCE_STATUS[account.status]}</strong></p>
  if (!account.terms) return <p role="status">Les candidatures aux missions ne sont pas encore ouvertes.</p>
  if (!verified) return <p role="status">Confirmez d’abord l’adresse e-mail de votre compte pour envoyer votre candidature.</p>

  return (
    <form className="grid gap-4" onSubmit={submit} key={account.terms.version}>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          ["display_name", "Nom affiché", 120], ["profession", "Métier principal", 100],
          ["skills", "Compétences", 500], ["languages", "Langues", 200],
          ["availability", "Disponibilité", 180],
        ].map(([name, label, limit]) => (
          <label key={name} className="text-sm font-semibold">{label}
            <input className={input} name={String(name)} required minLength={2} maxLength={Number(limit)} />
          </label>
        ))}
        <label className="text-sm font-semibold">Années d’expérience
          <input className={input} name="experience_years" type="number" required min={0} max={80} step={1} />
        </label>
      </div>
      <label className="text-sm font-semibold">Portfolio — 1 à 5 liens HTTPS, un par ligne
        <textarea className={input} name="portfolio" required rows={3} maxLength={2505} />
      </label>
      <label className="text-sm font-semibold">Courte biographie
        <textarea className={input} name="bio" required rows={4} minLength={10} maxLength={800} />
      </label>
      <details className="rounded-lg border border-[var(--ds-border)] p-3">
        <summary className="cursor-pointer font-semibold">Lire les conditions de collaboration ({account.terms.version})</summary>
        <p className="mt-3 wrap-anywhere whitespace-pre-wrap text-sm">{account.terms.body}</p>
      </details>
      <label className="flex items-start gap-2.5 text-sm">
        <input name="accepted" type="checkbox" className="mt-0.5" required />
        J’ai lu et j’accepte les conditions de collaboration.
      </label>
      {error && <p role="alert" className="text-sm text-[var(--ds-danger)]">{error}</p>}
      <button type="submit" className="btn-orange justify-self-start" disabled={busy}>{busy ? "Envoi…" : "Envoyer ma candidature privée"}</button>
    </form>
  )
}
