import { useEffect, useRef, useState, type FormEvent } from "react"
import { Link } from "react-router"
import { ArrowLeft, ArrowRight, CheckCircle2, Send } from "lucide-react"
import { useSettings } from "../../context/AppSettings"
import { DEADLINE_CHOICES } from "../../data/orderForms/forms"
import type { PricingService } from "../../data/services"
import { conversationReply, serviceGuide } from "../../data/orderForms/conversation"
import { track } from "../../lib/analytics"
import { api } from "../../lib/api"
import { quickQuoteDetails } from "../../lib/orderForm"
import { LoadingLogo } from "../Loader"

const FIELD = "w-full min-w-0 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg)] px-3 py-2.5 text-base"
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-accent-text)]"

export default function QuickQuote({ service, param }: { service: PricingService; param: string }) {
  const { lang, region } = useSettings()
  const [deadline, setDeadline] = useState("")
  const [error, setError] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle")
  const submitting = useRef(false)
  const started = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const guide = serviceGuide(service.id)
  const reply = conversationReply("deadline", deadline)
  const done = status === "done"

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [done])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = new FormData(event.currentTarget)
    if (String(form.get("website") ?? "")) return
    const details = quickQuoteDetails(service, {
      deadline: String(form.get("deadline") ?? ""),
      description: String(form.get("description") ?? ""),
      email: String(form.get("email") ?? ""),
    })
    if (!details) { setError("Vérifiez l’échéance, la description (10 caractères minimum) et votre adresse e-mail."); return }

    submitting.current = true
    setError("")
    setStatus("sending")
    try {
      const result = await api.submitLead({
        source: `brief:${param}`,
        email: details.email,
        lang,
        region,
        message: [
          `Demande rapide — ${service.name}`,
          `Échéance souhaitée : ${details.deadline.label}`,
          `Projet : ${details.description}`,
        ].join("\n"),
        meta: { brief: { engine: "quick", service: param, serviceId: service.id, serviceName: service.name, deadline: details.deadline.id } },
      })
      if (!result?.ok) throw new Error("lead")
      track("brief_submit", { service: param, engine: "quick" })
      setStatus("done")
    } catch {
      setError("La demande n’a pas pu être envoyée. Vos réponses sont toujours affichées : réessayez.")
      setStatus("idle")
    } finally {
      submitting.current = false
    }
  }

  return (
    <section lang="fr" className="min-h-[75vh] bg-[var(--ds-bg-sec)] py-8 sm:py-12">
      <div className="mx-auto w-full max-w-[760px] px-4 sm:px-6">
        {done ? (
          <div className="card grid justify-items-center gap-4 p-7 text-center sm:p-10">
            <CheckCircle2 size={42} className="text-[var(--ds-accent-text)]" aria-hidden="true" />
            <h1 ref={heading} tabIndex={-1} className="text-2xl font-extrabold">Demande reçue</h1>
            <p className="max-w-md text-[var(--ds-text-sec)]">L’équipe INOV va lire votre demande et vous recontacter par e-mail pour discuter des livrables et du délai. Aucun paiement n’a été effectué.</p>
            <Link to="/" className={`btn-orange ${FOCUS}`}>Retour à l’accueil</Link>
          </div>
        ) : (
          <>
            <Link to="/#briefs" className={`mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--ds-text-sec)] ${FOCUS}`}>
              <ArrowLeft size={16} aria-hidden="true" /> Changer de service
            </Link>
            <div className="card grid gap-5 p-5 sm:p-8">
              <header className="grid gap-2">
                <span className="section-tag justify-self-start">Parlons de votre projet</span>
                <h1 ref={heading} tabIndex={-1} className="text-2xl font-extrabold sm:text-3xl">{service.name}</h1>
                <p className="text-[var(--ds-text-sec)]">{guide.value}</p>
                <p className="mt-1 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-sec)] px-4 py-3 text-sm text-[var(--ds-text-sec)]">
                  <strong className="text-[var(--ds-text)]">Comment on travaille :</strong> {guide.delivery}
                </p>
                {service.priceNote && <p className="text-sm text-[var(--ds-text-sec)]">{service.priceNote}</p>}
              </header>
              <form className="grid gap-5" onSubmit={(event) => void submit(event)} onChange={() => {
                if (started.current) return
                started.current = true
                track("brief_start", { service: param, engine: "quick" })
              }}>
                <fieldset className="grid min-w-0 gap-5" disabled={status === "sending"}>
                  <label className="grid gap-1 text-sm font-bold">Pour quand en avez-vous besoin ?
                    <select name="deadline" className={`${FIELD} ${FOCUS}`} value={deadline} onChange={(event) => setDeadline(event.target.value)} required>
                      <option value="" disabled>Choisir une échéance</option>
                      {DEADLINE_CHOICES.map((choice) => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
                    </select>
                  </label>
                  <div aria-live="polite">{reply && <p className="rounded-xl bg-[var(--ds-accent-a08)] px-4 py-3 text-sm text-[var(--ds-text-sec)]"><strong className="text-[var(--ds-accent-text)]">Le conseil INOV · </strong>{reply}</p>}</div>
                  <label className="grid gap-1 text-sm font-bold">Qu’aimeriez-vous réaliser ?
                    <textarea name="description" aria-describedby="quick-project-example" className={`${FIELD} ${FOCUS} resize-y`} rows={4} minLength={10} maxLength={1000} required />
                    <span id="quick-project-example" className="font-normal text-[var(--ds-text-sec)]">Par exemple : « {guide.example} »</span>
                  </label>
                  <label className="grid gap-1 text-sm font-bold">Adresse e-mail
                    <input name="email" type="email" autoComplete="email" className={`${FIELD} ${FOCUS}`} required maxLength={200} />
                  </label>
                  <div className="sr-only" aria-hidden="true"><label>Ne pas remplir<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                </fieldset>
                <p className="text-sm text-[var(--ds-text-sec)]">On vous recontacte avec une proposition adaptée, sans engagement. <Link to="/confidentialite" className={`underline ${FOCUS}`}>Politique de confidentialité</Link></p>
                {error && <p role="alert" className="text-sm font-semibold text-[var(--ds-danger)]">{error}</p>}
                <div className="flex flex-wrap items-center gap-3">
                  <button type="submit" className={`btn-orange inline-flex min-h-11 items-center gap-2 ${FOCUS}`} disabled={status === "sending"}>
                    {status === "sending" ? <><LoadingLogo compact /> Envoi en cours…</> : <><Send size={16} aria-hidden="true" /> Envoyer ma demande</>}
                  </button>
                  <span role="status" className="sr-only">{status === "sending" ? "Envoi en cours…" : ""}</span>
                  <Link to={`/brief/${param}`} className={`inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--ds-accent-text)] underline ${FOCUS}`}>
                    Ouvrir le brief détaillé <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
