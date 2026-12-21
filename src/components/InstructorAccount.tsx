import { useEffect, useState, type FormEvent } from "react"
import { supabase } from "../lib/supabaseClient"
import { FREELANCE_STATUS, type FreelanceStatus } from "../lib/freelance"
import { INSTRUCTOR_OPTIONS, readInstructorApplication, type OptionGroup } from "../lib/instructorApplication"

type Account = {
  status: "invited" | FreelanceStatus
  terms: { version: string; body: string; accepted: boolean } | null
}

const field = "w-full rounded-lg border border-[var(--ds-border)] bg-[var(--ds-bg)] p-2"
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent-text)]"

function Question({ label, optional, hint, children }: { label: string; optional?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1">
      <span className="font-bold">{label}{optional ? <span className="font-normal text-[var(--ds-text-sec)]"> · facultatif</span> : " *"}</span>
      {hint && <span className="text-[var(--ds-text-sec)]">{hint}</span>}
      {children}
    </label>
  )
}

function Choices({ legend, name, type, optional, hint }: { legend: string; name: OptionGroup; type: "radio" | "checkbox"; optional?: boolean; hint?: string }) {
  return (
    <fieldset className="m-0 grid min-w-0 gap-2 border-0 p-0">
      <legend className="mb-1 p-0 font-bold">
        {legend}{optional ? <span className="font-normal text-[var(--ds-text-sec)]"> · facultatif</span> : " *"}
      </legend>
      {hint && <p className="m-0 text-[var(--ds-text-sec)]">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {INSTRUCTOR_OPTIONS[name].map(([id, label], index) => (
          <label key={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[var(--ds-border)] px-3 py-1.5 has-[:checked]:border-[var(--ds-accent)] has-[:checked]:bg-[var(--ds-accent-a10)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--ds-accent-text)]">
            <input type={type} name={name} value={id} required={!optional && type === "radio" && index === 0} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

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
    const parsed = termsVersion ? null : readInstructorApplication(new FormData(e.currentTarget))
    if (parsed && !parsed.ok) { setError(parsed.error); return }
    setBusy(true)
    setError("")
    setMessage("")
    try {
      const { error } = termsVersion || !parsed?.ok
        ? await supabase.rpc("accept_instructor_terms", { p_version: termsVersion })
        : await supabase.rpc("submit_instructor_application_v2", { p_application: parsed.application })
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
        <form className="grid max-w-2xl gap-5 text-sm" onSubmit={(e) => void save(e)}>
          <p className="m-0 text-[var(--ds-text-sec)]">
            Parlez-nous de la formation que vous aimeriez donner. Ces questions ne sont pas celles de votre candidature collaborateur : elles portent sur votre sujet, votre public et votre façon d’enseigner. Les champs marqués d’une étoile sont obligatoires, les autres peuvent rester vides.
          </p>

          <section className="grid gap-4" aria-label="Votre formation">
            <h4 className="m-0 text-base font-extrabold">Votre formation</h4>
            <Question label="Quel est le sujet de la formation ?" hint="Une phrase suffit, par exemple « Créer un logo professionnel avec un téléphone ».">
              <input className={`${field} ${focusRing}`} name="topic" required minLength={3} maxLength={250} />
            </Question>
            <Choices legend="Dans quel domaine ?" name="category" type="radio" />
            <Choices legend="À quel niveau s’adresse-t-elle ?" name="levels" type="checkbox" hint="Plusieurs choix possibles." />
            <Choices legend="Sous quelle forme ?" name="formats" type="checkbox" hint="Plusieurs choix possibles." />
            <Choices legend="Dans quelle langue enseignez-vous ?" name="languages" type="checkbox" hint="Plusieurs choix possibles." />
          </section>

          <section className="grid gap-4" aria-label="Votre expérience">
            <h4 className="m-0 text-base font-extrabold">Votre expérience</h4>
            <Choices legend="Avez-vous déjà enseigné ou formé ?" name="teaching" type="radio" />
            <Question label="Quelle est votre expérience dans ce domaine ?" hint="Parcours, réalisations, années de pratique.">
              <textarea className={`${field} ${focusRing}`} name="experience" required minLength={10} maxLength={2000} rows={4} />
            </Question>
          </section>

          <section className="grid gap-4" aria-label="Pour mieux vous accompagner">
            <h4 className="m-0 text-base font-extrabold">Pour mieux vous accompagner <span className="font-normal text-[var(--ds-text-sec)]">· facultatif</span></h4>
            <Choices legend="À qui s’adresse-t-elle ?" name="audiences" type="checkbox" optional />
            <Choices legend="Quelle durée envisagez-vous ?" name="duration" type="radio" optional />
            <Choices legend="Comment comptez-vous produire les contenus ?" name="production" type="radio" optional />
            <Choices legend="Quand pourriez-vous commencer ?" name="start" type="radio" optional />
            <Question label="Quel plan envisagez-vous ?" optional hint="Les grandes parties, ou ce que les étudiants sauront faire à la fin.">
              <textarea className={`${field} ${focusRing}`} name="outline" maxLength={1500} rows={3} />
            </Question>
            <Question label="Un exemple de votre travail ou d’un cours" optional hint="Lien HTTPS : vidéo, article, présentation, page de cours.">
              <input className={`${field} ${focusRing}`} name="example_url" type="url" pattern="https://.+" maxLength={500} />
            </Question>
            <Question label="Un message pour l’équipe INOV" optional>
              <textarea className={`${field} ${focusRing}`} name="notes" maxLength={1000} rows={2} />
            </Question>
          </section>

          <label className="flex items-start gap-2.5">
            <input type="checkbox" name="rights" required className="mt-0.5" />
            <span>Je confirme détenir les droits sur les vidéos, images, musiques et documents que je présenterai. *</span>
          </label>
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
