import {
  Home, Inbox, Wallet, MessageSquareQuote, FileText, Tags, Package, LayoutGrid,
  Newspaper, PenLine, GraduationCap, Handshake, Mail, Send, Link2, Sparkles, CalendarClock,
  ClipboardList, Bell, Settings as SettingsIcon, BookOpen, MessagesSquare, UserRound,
} from "lucide-react"

// All admin section keys. `home` is the overview landing view; the rest map 1:1 to
// the existing tab components. Keeping this union here (rather than inline in the
// shell) lets nav config, deep-linking and the command palette share one source.
export type Tab =
  | "home"
  | "leads" | "payments" | "reviews" | "documents"
  | "content" | "pricing" | "services" | "portfolio" | "blog" | "formation" | "collaborateurs"
  | "newsletter" | "campaigns" | "reminder-emails" | "email-previews" | "links" | "social"
  | "assistant" | "reminders" | "procedures" | "eventualites" | "scripts"
  | "settings" | "cv"

export interface NavItem {
  key: Tab
  label: string
  icon: React.ReactNode
  /** Short hint shown in the command palette for extra searchable context. */
  hint?: string
}
export interface NavGroup {
  label: string
  items: NavItem[]
}

const ic = { size: 18 } as const

// The 18 sections regrouped into 5 business-meaningful categories so the admin
// stops being one flat 18-item list. Order within groups mirrors daily workflow.
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Commercial",
    items: [
      { key: "leads", label: "Devis & contacts", icon: <Inbox {...ic} />, hint: "prospects leads demandes" },
      { key: "payments", label: "Paiements", icon: <Wallet {...ic} />, hint: "moncash natcash buh upwork" },
      { key: "reviews", label: "Avis clients", icon: <MessageSquareQuote {...ic} />, hint: "témoignages notes" },
      { key: "documents", label: "Proforma & reçus", icon: <FileText {...ic} />, hint: "pdf facture devis" },
    ],
  },
  {
    label: "Contenu du site",
    items: [
      { key: "content", label: "Textes et images", icon: <PenLine {...ic} />, hint: "modifier textes images logo photo traduction accueil" },
      { key: "pricing", label: "Tarifs", icon: <Tags {...ic} />, hint: "prix ppp régions" },
      { key: "services", label: "Cartes de service", icon: <Package {...ic} /> },
      { key: "portfolio", label: "Portfolio", icon: <LayoutGrid {...ic} />, hint: "galeries albums travaux" },
      { key: "blog", label: "Blog", icon: <Newspaper {...ic} />, hint: "articles" },
      { key: "formation", label: "Formations", icon: <GraduationCap {...ic} />, hint: "cours live replay conférence" },
      { key: "scripts", label: "Scripts formations", icon: <BookOpen {...ic} />, hint: "conférence cours préenregistrés plan de séance" },
      { key: "collaborateurs", label: "Collaborateurs", icon: <Handshake {...ic} /> },
    ],
  },
  {
    label: "Marketing",
    items: [
      { key: "newsletter", label: "Newsletter", icon: <Mail {...ic} />, hint: "abonnés" },
      { key: "campaigns", label: "Campagnes e-mail", icon: <Send {...ic} /> },
      { key: "reminder-emails", label: "Relances e-mail", icon: <Bell {...ic} />, hint: "devis paiement formation client inactif" },
      { key: "email-previews", label: "Aperçus e-mail", icon: <Mail {...ic} />, hint: "modèles client notifications internes sans envoi" },
      { key: "links", label: "Liens à partager", icon: <Link2 {...ic} /> },
      { key: "social", label: "Réponses sociales", icon: <MessagesSquare {...ic} />, hint: "instagram facebook commentaires dm faq réponses vidéo" },
    ],
  },
  {
    label: "Outils & IA",
    items: [
      { key: "assistant", label: "Assistant IA", icon: <Sparkles {...ic} />, hint: "gemini chat" },
      { key: "reminders", label: "Rappels & RDV", icon: <CalendarClock {...ic} /> },
      { key: "procedures", label: "Procédures services", icon: <ClipboardList {...ic} /> },
      { key: "eventualites", label: "Éventualités", icon: <Bell {...ic} />, hint: "incidents journal" },
    ],
  },
  {
    label: "Mon profil pro",
    items: [
      { key: "cv", label: "CV & Portfolio", icon: <UserRound {...ic} />, hint: "cv portfolio pdf recruteur emploi lien partager designer" },
    ],
  },
  {
    label: "Système",
    items: [
      { key: "settings", label: "Paramètres", icon: <SettingsIcon {...ic} />, hint: "sécurité 2fa mfa" },
    ],
  },
]

// The standalone overview entry rendered above the groups.
export const HOME_ITEM: NavItem = { key: "home", label: "Accueil", icon: <Home {...ic} /> }

// Flat lookup used by the command palette and breadcrumb.
export const ALL_ITEMS: NavItem[] = [HOME_ITEM, ...NAV_GROUPS.flatMap((g) => g.items)]

export function itemFor(key: Tab): NavItem {
  return ALL_ITEMS.find((i) => i.key === key) ?? HOME_ITEM
}
export function groupOf(key: Tab): string | null {
  for (const g of NAV_GROUPS) if (g.items.some((i) => i.key === key)) return g.label
  return null
}

// One-line purpose shown under each page title so the admin always knows where they
// are and what the screen is for (orientation reduces cognitive load).
export const DESCRIPTIONS: Record<Tab, string> = {
  home: "Ce qui demande votre attention aujourd'hui.",
  leads: "Les demandes de devis et messages reçus. Répondez, suivez le statut, générez un document.",
  payments: "Vérifiez les paiements déclarés (MonCash, NatCash, BUH) et les demandes Upwork.",
  reviews: "Modérez les avis clients avant leur publication sur le site.",
  documents: "Créez et téléchargez proformas, reçus et fiches de livraison en PDF ou PNG.",
  content: "Modifiez les textes et les images principales du site, dans chaque langue, sans toucher au code.",
  pricing: "Ajustez les tarifs affichés sur le site.",
  services: "Gérez les cartes de service présentées aux visiteurs.",
  portfolio: "Ajoutez, masquez ou réorganisez les albums de réalisations.",
  blog: "Rédigez et publiez les articles du blog.",
  formation: "Gérez vos formations, replays et conférences.",
  scripts: "Plans de séance et scripts pour vos conférences et cours.",
  collaborateurs: "Validez les candidatures et cartes des collaborateurs du réseau.",
  newsletter: "Consultez et gérez les abonnés à la newsletter.",
  campaigns: "Composez et envoyez des campagnes e-mail.",
  "reminder-emails": "Relances automatiques par e-mail : devis, paiement, formation, clients inactifs.",
  "email-previews": "Comparez les messages clients et internes sur ordinateur et mobile, sans les envoyer.",
  links: "Liens prêts à partager avec vos clients et sur les réseaux.",
  social: "Réponses types pour commentaires et messages sur les réseaux sociaux.",
  assistant: "Votre assistant IA pour rédiger, reformuler et brainstormer.",
  reminders: "Rappels et rendez-vous, avec export calendrier.",
  procedures: "Procédures étape par étape pour chaque service.",
  eventualites: "Journal des incidents et imprévus.",
  settings: "Sécurité, double authentification et réglages du site.",
  cv: "Votre vitrine pour les recruteurs : lien partageable, CV et portfolio PDF.",
}
