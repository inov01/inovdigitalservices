import { useMemo, useState } from "react"
import { Mail, Monitor, Smartphone } from "lucide-react"
import type { Lead } from "../../lib/api"
import {
  addDocumentEmailHeader, buildFollowUpHtml, buildProformaEmailHtml, emailLogoUrl,
  renderEmail, type EmailMessage, type EmailTheme,
} from "../../../supabase/functions/make-server-df4bb120/emailTemplates"
import {
  SITE_URL, buildDeliveryHtml, buildNewsletterHtml, buildProformaHtml, buildReceiptHtml,
  buildReminderEmailHtml, type ReminderEmailKind,
} from "./shared"

const example: Lead = {
  id: "exemple-01", createdAt: "2026-06-15T12:00:00Z", status: "won", source: "brief:video",
  name: "Camille Martin", email: "camille@example.com", phone: "+1 202 555 0104", lang: "fr",
  currency: "USD", region: "", total: 120, deposit: 84, budget: "",
  items: [{ name: "Montage vidéo", tier: "Standard", qty: 1, price: 120 }],
  message: "Une vidéo verticale de 30 secondes pour le lancement.\nÉchéance souhaitée : le 30 juin.",
  meta: { proformaNo: "PF-EXEMPLE", deliveryNo: "BL-EXEMPLE", revisionDays: 7 },
}

const notices: Record<string, [string, EmailMessage]> = {
  brief: ["Nouveau brief · Montage vidéo · Camille Martin", {
    title: "Nouvelle demande", preview: "Montage vidéo", details: [["Service ou source", "Montage vidéo"], ["Client", example.name], ["E-mail", example.email], ["Téléphone", example.phone]], paragraphs: [example.message],
    action: { label: "Répondre sur WhatsApp", href: "https://wa.me/12025550104" },
  }],
  contact: ["Nouvelle demande · Contact · Camille Martin", {
    title: "Nouvelle demande", details: [["Service ou source", "contact"], ["Client", example.name], ["E-mail", example.email], ["Téléphone", "—"]], paragraphs: ["Bonjour, proposez-vous la création d’une charte graphique ?"],
    action: { label: "Ouvrir l’administration", href: `${SITE_URL}/admin` },
  }],
  quote: ["Nouvelle demande · Devis · Camille Martin", {
    title: "Nouvelle demande", details: [["Service ou source", "quote"], ["Client", example.name], ["E-mail", example.email], ["Téléphone", example.phone], ["Total", "120 USD"]],
  }],
  formation: ["Nouvelle inscription formation · Atelier design", {
    title: "Nouvelle inscription", details: [["Formation", "Atelier design"], ["Nom", example.name], ["E-mail", example.email], ["WhatsApp", example.phone]],
  }],
  collaborator: ["Nouvelle candidature collaborateur · Camille Martin", {
    title: "Nouvelle candidature collaborateur", details: [["Nom", example.name], ["Métier", "Graphiste"], ["Service", "Identité visuelle"], ["Tarif", "Sur devis"], ["Ville", "Montréal"], ["WhatsApp", example.phone], ["E-mail", example.email]],
    action: { label: "Ouvrir l’administration", href: `${SITE_URL}/admin` },
  }],
  whatsapp: ["Réponse WhatsApp de Camille Martin", {
    title: "Message WhatsApp reçu", details: [["De", `${example.name} (${example.phone})`]], paragraphs: ["Bonjour, je voudrais confirmer le délai de livraison."],
    action: { label: "Répondre sur WhatsApp", href: "https://wa.me/12025550104" },
  }],
  socialMessage: ["Instagram / Messenger · Message direct", {
    title: "Instagram, message reçu", paragraphs: ["Message reçu :\nProposez-vous aussi du motion design ?\n\nRéponse automatique :\nMerci pour votre message. Notre équipe vous recontactera."],
  }],
  socialComment: ["Instagram / Facebook · Nouveau commentaire", {
    title: "Facebook, nouveau commentaire", paragraphs: ["Commentaire :\nComment demander un devis ?\n\nUne réponse publique et un message privé ont été envoyés."],
  }],
}

const reminders: [ReminderEmailKind, string][] = [
  ["quote", "Devis"], ["payment", "Paiement"], ["registration", "Inscription"],
  ["training", "Formation"], ["followup", "Suivi"], ["reactivation", "Réactivation"],
]

const scenarios = [
  { label: "Notifications internes", cases: [
    ["brief", "Nouveau brief"], ["contact", "Message de contact"], ["quote", "Demande de devis"],
    ["formation", "Inscription à une formation"], ["collaborator", "Candidature collaborateur"],
    ["whatsapp", "Réponse WhatsApp"], ["socialMessage", "Message Instagram / Messenger"], ["socialComment", "Commentaire Instagram / Facebook"],
  ] },
  { label: "Documents (message uniquement)", cases: [
    ["proforma", "Proforma · client"], ["proformaTeam", "Proforma · équipe"], ["receipt", "Reçu de paiement · client"],
    ["delivery", "Bon de livraison · client"], ["deliveryTeam", "Bon de livraison · équipe"],
  ] },
  { label: "Messages client", cases: [
    ["followup1", "Première relance automatique"], ["followup2", "Dernière relance automatique"],
    ["approved", "Candidature approuvée"], ["rejected", "Candidature non retenue"], ["suspended", "Accès collaborateur suspendu"],
    ["newsletter", "Newsletter"],
    ...reminders.map(([key, label]) => [`reminder:${key}`, `Relance préparée · ${label}`]),
  ] },
  { label: "Pour les futurs messages", cases: [["future", "Modèle réutilisable"]] },
]

export default function EmailPreviews() {
  const [scenario, setScenario] = useState("brief")
  const [device, setDevice] = useState<"mobile" | "desktop">("desktop")
  const [theme, setTheme] = useState<EmailTheme>("dark")
  const [lang, setLang] = useState<"fr" | "ht">("fr")
  const [futureTitle, setFutureTitle] = useState("Votre projet a franchi une étape")
  const [futureBody, setFutureBody] = useState("Bonjour Camille,\nNotre équipe a terminé la première étape. Nous reviendrons vers vous avec la suite.")
  const { subject, html } = useMemo(() => {
    const brand = { siteUrl: window.location.origin, theme: scenario === "future" ? theme : "dark" } as const
    const notice = notices[scenario]
    if (notice) return { subject: notice[0], html: renderEmail(brand, { label: "Notification interne", ...notice[1] }) }
    switch (scenario) {
      case "proforma":
        return { subject: "Votre facture proforma n° PF-EXEMPLE", html: buildProformaEmailHtml(brand, { hasPng: false, first: "Camille", no: "PF-EXEMPLE", totalStr: "120 USD", documentHtml: buildProformaHtml(example) }) }
      case "proformaTeam":
        return { subject: "Nouvelle demande de proforma · Camille Martin", html: addDocumentEmailHeader(brand, buildProformaHtml(example)) }
      case "receipt":
        return { subject: "Votre reçu de paiement · Camille Martin", html: addDocumentEmailHeader(brand, buildReceiptHtml(example)) }
      case "delivery":
      case "deliveryTeam":
        return { subject: scenario === "delivery" ? "Votre bon de livraison n° BL-EXEMPLE" : "Bon de livraison envoyé · Camille Martin", html: addDocumentEmailHeader(brand, buildDeliveryHtml(example)) }
      case "followup1":
      case "followup2":
        return { subject: scenario === "followup1" ? "Camille, votre devis vous attend" : "Dernière relance concernant votre devis", html: buildFollowUpHtml(brand, example.phone, { ...example, lang }, scenario === "followup1" ? 1 : 2) }
      case "approved":
      case "rejected":
      case "suspended": {
        const copy = {
          approved: "Votre candidature est approuvée. Votre statut est visible dans votre compte INOV.",
          rejected: "Votre candidature n’a pas été retenue. Vous pouvez consulter son statut dans votre compte INOV.",
          suspended: "Votre accès collaborateur a été suspendu. Votre compte client INOV reste accessible.",
        }
        return { subject: "Statut de votre candidature freelance", html: renderEmail(brand, { title: "Statut de votre candidature", label: "Collaboration", paragraphs: [copy[scenario]] }) }
      }
      case "newsletter":
        return { subject: "Les nouvelles du studio", html: buildNewsletterHtml({ subject: "Les nouvelles du studio", intro: "Bonjour Camille,\n\nVoici les dernières nouvelles du studio INOV.", articles: [] }) }
      case "future":
        return { subject: futureTitle || "Nouveau message INOV", html: renderEmail(brand, {
          label: "Suivi de projet", title: futureTitle || "Nouveau message INOV",
          paragraphs: [futureBody], action: { label: "Consulter mon espace", href: `${SITE_URL}/compte` },
        }) }
      default:
        return buildReminderEmailHtml({ kind: scenario.slice("reminder:".length) as ReminderEmailKind, lang, firstName: "Camille", detail: "Référence : EXEMPLE-01", actionUrl: SITE_URL })
    }
  }, [scenario, theme, lang, futureTitle, futureBody])

  const previewHtml = useMemo(() => {
    const doc = new DOMParser().parseFromString(html.split(emailLogoUrl(SITE_URL)).join(emailLogoUrl(window.location.origin)), "text/html")
    doc.querySelectorAll("a[href]").forEach(link => link.removeAttribute("href"))
    return `<!doctype html>${doc.documentElement.outerHTML}`
  }, [html])
  const bilingual = scenario.startsWith("followup") || scenario.startsWith("reminder:")
  const control = "w-full rounded-lg border border-[var(--ds-border)] bg-[var(--ds-bg)] px-3 py-2 text-[var(--ds-text)]"

  return (
    <section className="grid gap-4">
      <p className="text-sm text-[var(--ds-text-sec)]">Données fictives, liens désactivés et aucun envoi. Les documents sont affichés à titre d’exemple.</p>
      <div className="grid gap-3 rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-card)] p-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">Type de message
          <select className={control} value={scenario} onChange={event => setScenario(event.target.value)}>
            {scenarios.map(group => <optgroup key={group.label} label={group.label}>{group.cases.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</optgroup>)}
          </select>
        </label>
        <div role="group" aria-label="Largeur de l’aperçu" className="flex flex-wrap items-end gap-2">
          {([["desktop", "Ordinateur", Monitor], ["mobile", "Mobile", Smartphone]] as const).map(([key, label, Icon]) => (
            <button type="button" key={key} aria-pressed={device === key} onClick={() => setDevice(key)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--ds-border)] px-3 text-sm font-semibold ${device === key ? "bg-[var(--ds-accent-a10)] text-[var(--ds-accent-text)]" : ""}`}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
        {bilingual && <label className="grid gap-1 text-sm font-semibold">Langue
          <select className={control} value={lang} onChange={event => setLang(event.target.value === "ht" ? "ht" : "fr")}>
            <option value="fr">Français</option><option value="ht">Kreyòl</option>
          </select>
        </label>}
        {scenario === "future" && <>
          <label className="grid gap-1 text-sm font-semibold">Fond du bandeau
            <select className={control} value={theme} onChange={event => setTheme(event.target.value === "light" ? "light" : "dark")}>
              <option value="dark">Sombre · logo blanc</option><option value="light">Clair · logo noir</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">Titre
            <input className={control} value={futureTitle} maxLength={120} onChange={event => setFutureTitle(event.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-semibold sm:col-span-2">Message
            <textarea className={control} rows={3} value={futureBody} maxLength={2000} onChange={event => setFutureBody(event.target.value)} />
          </label>
        </>}
      </div>
      <div className="overflow-hidden rounded-xl border border-[var(--ds-border)] bg-[var(--ds-bg-sec)]">
        <p className="flex items-center gap-2 border-b border-[var(--ds-border)] px-4 py-3 text-sm font-bold"><Mail size={17} aria-hidden="true" className="shrink-0" />{subject}</p>
        <iframe sandbox="" title={`Aperçu e-mail : ${subject}`} srcDoc={previewHtml}
          className="mx-auto block h-[66vh] w-full border-0 bg-[#f3efeb]" style={{ maxWidth: device === "mobile" ? 375 : 820 }} />
      </div>
    </section>
  )
}
