export type ShareLink = {
  label: string
  path: string
  hint?: string
  /** WhatsApp introduction; the link is added on the next line. */
  message?: string
}

// Where each kind of applicant lands. Instructor access is by invitation only: the
// link opens the account area, where the instructor space appears once invited.
export const MEMBERSHIP_LINKS: ShareLink[] = [
  {
    label: "Devenir collaborateur", path: "/collaborateur", hint: "Candidature aux missions INOV",
    message: "Bonjour ! Vous pouvez candidater aux missions d’INOV Digital Services ici :",
  },
  {
    label: "Devenir formateur", path: "/compte?espace=formateur", hint: "Sur invitation : invitez d’abord le collaborateur approuvé",
    message: "Bonjour ! Voici le lien pour accéder à votre espace formateur INOV Digital Services (connectez-vous avec votre compte) :",
  },
  {
    label: "Devenir ambassadeur", path: "/compte?espace=ambassadeur", hint: "Lien de parrainage personnel, dès la création du compte",
    message: "Bonjour ! Créez votre compte INOV Digital Services et recommandez-nous avec votre lien personnel :",
  },
  {
    label: "Espace étudiant", path: "/compte?espace=etudiant", hint: "Formations suivies et accès gratuits",
    message: "Bonjour ! Retrouvez vos formations INOV Digital Services dans votre espace étudiant :",
  },
]

type FormationLink = { id: string; slug?: string; title: string; free: boolean; published?: boolean; order?: number }

/** One registration link per formation: the page carries the course and its enrolment form. */
export function formationShareLinks(formations: FormationLink[]): ShareLink[] {
  return [...formations]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.title.localeCompare(b.title, "fr"))
    .map((f) => ({
      label: f.title,
      path: `/formation/${encodeURIComponent(f.slug ?? f.id)}`,
      hint: [f.free ? "Gratuite" : "Payante", f.published === false ? "brouillon, non visible" : ""].filter(Boolean).join(", "),
      message: `Bonjour ! Inscrivez-vous à la formation « ${f.title} » (${f.free ? "gratuite" : "payante"}) chez INOV Digital Services :`,
    }))
}
