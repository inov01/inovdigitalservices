import { useEffect, useRef, useState, type FormEvent } from "react"
import { Link } from "react-router"
import { ArrowLeft, ArrowRight, CheckCircle2, Send } from "lucide-react"
import { useSettings } from "../../context/AppSettings"
import { DEADLINE_CHOICES } from "../../data/orderForms/forms"
import { TIER_KEYS, tierValues, type PricingService, type TierKey } from "../../data/services"
import { track } from "../../lib/analytics"
import { api } from "../../lib/api"
import { estimate, quickQuoteDetails } from "../../lib/orderForm"

const TIER_LABEL = { essentiel: "Essentiel", standard: "Standard", premium: "Premium" }
const FIELD = "w-full min-w-0 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg)] px-3 py-2.5 text-base"
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ds-accent-text)]"

export default function QuickQuote({ service, param }: { service: PricingService; param: string }) {
  const { lang, fmt, priceFor, currency, region } = useSettings()
  const [tier, setTier] = useState<TierKey>("standard")
  const [error, setError] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle")
  const submitting = useRef(false)
  const started = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const price = estimate(service, { tier })
  const money = (amount: number) => fmt(priceFor(amount))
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
      tier,
      deadline: String(form.get("deadline") ?? ""),
      description: String(form.get("description") ?? ""),
      email: String(form.get("email") ?? ""),
    })
    if (!details) { setError("Vérifiez l’échéance, la description (10 caractères minimum) et votre adresse e-mail."); return }

    submitting.current = true
    setError("")
    setStatus("sending")
    try {
      const amount = money(details.price.total)
      const result = await api.submitLead({
        source: `brief:${param}`,
        email: details.email,
        lang,
        currency,
        region,
        message: [
          `Demande rapide — ${service.name}`,
          `Formule : ${TIER_LABEL[details.tier]}`,
          `Échéance souhaitée : ${details.deadline.label}`,
          `Estimation indicative affichée : ${amount}`,
          `Projet : ${details.description}`,
        ].join("\n"),
        meta: { brief: { engine: "quick", service: param, serviceId: service.id, serviceName: service.name, tier: details.tier, deadline: details.deadline.id, estimateUsd: details.price.total } },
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
            <p className="max-w-md text-[var(--ds-text-sec)]">Nous vous recontacterons par e-mail pour confirmer le prix et le délai. Aucun paiement n’a été effectué.</p>
            <Link to="/" className={`btn-orange ${FOCUS}`}>Retour à l’accueil</Link>
          </div>
        ) : (
          <>
            <Link to="/#briefs" className={`mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--ds-text-sec)] ${FOCUS}`}>
              <ArrowLeft size={16} aria-hidden="true" /> Changer de service
            </Link>
            <div className="card grid gap-5 p-5 sm:p-8">
              <header className="grid gap-2">
                <span className="section-tag justify-self-start">Estimation sans engagement</span>
                <h1 ref={heading} tabIndex={-1} className="text-2xl font-extrabold sm:text-3xl">{service.name}</h1>
                <p className="text-[var(--ds-text-sec)]">Choisissez une formule, puis décrivez votre projet en quelques mots. Le prix final et le délai seront confirmés dans votre devis.</p>
              </header>
              <form className="grid gap-5" onSubmit={(event) => void submit(event)} onChange={() => {
                if (started.current) return
                started.current = true
                track("brief_start", { service: param, engine: "quick" })
              }}>
                <fieldset className="grid min-w-0 gap-5" disabled={status === "sending"}>
                  <fieldset className="min-w-0">
                    <legend className="mb-2 font-bold">Formule</legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {TIER_KEYS.map((option) => {
                        const values = tierValues(service, option)
                        const active = tier === option
                        return (
                          <label key={option} className={`grid cursor-pointer content-start gap-1 rounded-xl border p-3 ${active ? "border-[var(--ds-accent-text)] bg-[var(--ds-accent-a08)]" : "border-[var(--ds-border)]"}`}>
                            <span className="flex items-center gap-2 font-bold">
                              <input type="radio" name="tier" value={option} checked={active} onChange={() => setTier(option)} className={FOCUS} />
                              {TIER_LABEL[option]}
                            </span>
                            <span className="font-extrabold">{money(estimate(service, { tier: option }).total)}</span>
                            <span className="text-sm text-[var(--ds-text-sec)]">{values.revisions} révision{values.revisions > 1 ? "s" : ""} sous {values.revisionDays} jours après livraison</span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                  <div className="grid gap-1 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-sec)] px-4 py-3">
                    <p aria-live="polite">Estimation indicative : <strong className="text-lg">{money(price.total)}</strong></p>
                    <p className="text-sm text-[var(--ds-text-sec)]">Délai standard indicatif : {service.deliveryDays} jours après réception de l’acompte et du brief complet.</p>
                    {service.priceNote && <p className="text-sm font-semibold">{service.priceNote}</p>}
                  </div>
                  <label className="grid gap-1 text-sm font-bold">Échéance souhaitée
                    <select name="deadline" className={`${FIELD} ${FOCUS}`} defaultValue="" required>
                      <option value="" disabled>Choisir une échéance</option>
                      {DEADLINE_CHOICES.map((choice) => <option key={choice.id} value={choice.id}>{choice.label}</option>)}
                    </select>
                  </label>
                  <label className="grid gap-1 text-sm font-bold">Votre projet en quelques mots
                    <textarea name="description" className={`${FIELD} ${FOCUS} resize-y`} rows={4} minLength={10} maxLength={1000} required placeholder="Ex. Un flyer pour annoncer l’ouverture de mon restaurant." />
                  </label>
                  <label className="grid gap-1 text-sm font-bold">Adresse e-mail
                    <input name="email" type="email" autoComplete="email" className={`${FIELD} ${FOCUS}`} required maxLength={200} />
                  </label>
                  <div className="sr-only" aria-hidden="true"><label>Ne pas remplir<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
                </fieldset>
                <p className="text-sm text-[var(--ds-text-sec)]">Nous utiliserons votre e-mail pour répondre à la demande. <Link to="/confidentialite" className={`underline ${FOCUS}`}>Politique de confidentialité</Link></p>
                {error && <p role="alert" className="text-sm font-semibold text-[var(--ds-danger)]">{error}</p>}
                <div className="flex flex-wrap items-center gap-3">
                  <button type="submit" className={`btn-orange inline-flex min-h-11 items-center gap-2 ${FOCUS}`} disabled={status === "sending"}>
                    <Send size={16} aria-hidden="true" /> {status === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}
                  </button>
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
