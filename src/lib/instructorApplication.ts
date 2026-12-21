// Questions of the instructor application. Ids must match the allowlists enforced by
// public.submit_instructor_application_v2 in the database.
type Option = readonly [id: string, label: string]

export const INSTRUCTOR_OPTIONS = {
  category: [
    ["design", "Design graphique et logo"], ["branding", "Image de marque et identité"], ["video", "Vidéo et montage"],
    ["motion", "Motion design et animation"], ["web", "Web et numérique"], ["marketing", "Marketing et réseaux sociaux"],
    ["business", "Entrepreneuriat et gestion"], ["photo", "Photographie"], ["language", "Langues"], ["other", "Autre domaine"],
  ],
  levels: [["beginner", "Débutant"], ["intermediate", "Intermédiaire"], ["advanced", "Avancé"]],
  formats: [
    ["recorded", "Vidéos préenregistrées"], ["live", "Cours en direct"],
    ["workshop", "Atelier pratique"], ["coaching", "Accompagnement individuel"],
  ],
  languages: [
    ["fr", "Français"], ["en", "Anglais"], ["es", "Espagnol"], ["ht", "Créole haïtien"],
    ["pt", "Portugais"], ["it", "Italien"], ["de", "Allemand"], ["ar", "Arabe"],
  ],
  audiences: [
    ["individuals", "Particuliers"], ["students", "Étudiants et jeunes"], ["entrepreneurs", "Entrepreneurs"],
    ["professionals", "Professionnels en poste"], ["organisations", "Associations et organisations"],
  ],
  teaching: [
    ["none", "Jamais : ce serait une première"], ["informal", "Quelques ateliers ou présentations"],
    ["regular", "Enseignant ou formateur régulier"], ["years", "Plusieurs années d’enseignement"],
  ],
  duration: [
    ["under2", "Moins de 2 heures"], ["two_to_five", "2 à 5 heures"], ["five_to_ten", "5 à 10 heures"],
    ["over10", "Plus de 10 heures"], ["unknown", "Je ne sais pas encore"],
  ],
  production: [
    ["self_phone", "Je filme moi-même avec un téléphone"], ["self_equipment", "J’ai du matériel vidéo et audio"],
    ["need_help", "J’ai besoin d’aide pour la production"],
  ],
  start: [["month", "Dans le mois"], ["quarter", "Dans les 2 à 3 mois"], ["later", "Plus tard"]],
} as const satisfies Record<string, readonly Option[]>

export type OptionGroup = keyof typeof INSTRUCTOR_OPTIONS

export const optionLabel = (group: OptionGroup, id: string) =>
  (INSTRUCTOR_OPTIONS[group] as readonly Option[]).find(([value]) => value === id)?.[1] ?? id

export type InstructorApplication = {
  topic: string
  category: string
  levels: string[]
  formats: string[]
  languages: string[]
  audiences: string[]
  teaching: string
  experience: string
  duration?: string
  outline?: string
  production?: string
  start?: string
  example_url?: string
  notes?: string
  rights_confirmed: true
}

const ids = (group: OptionGroup) => (INSTRUCTOR_OPTIONS[group] as readonly Option[]).map(([id]) => id)
const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim()
const choices = (form: FormData, name: OptionGroup) =>
  form.getAll(name).map(String).filter((value) => ids(name).includes(value))
const choice = (form: FormData, name: OptionGroup) => {
  const value = text(form, name)
  return ids(name).includes(value) ? value : ""
}

/** Same rules as the database, so mistakes are explained before anything is sent. */
export function readInstructorApplication(form: FormData): { ok: true; application: InstructorApplication } | { ok: false; error: string } {
  const topic = text(form, "topic")
  const experience = text(form, "experience")
  const example = text(form, "example_url")
  const outline = text(form, "outline")
  const notes = text(form, "notes")
  const category = choice(form, "category")
  const teaching = choice(form, "teaching")
  const levels = choices(form, "levels")
  const formats = choices(form, "formats")
  const languages = choices(form, "languages")

  if (topic.length < 3 || topic.length > 250) return { ok: false, error: "Indiquez le sujet de votre formation (3 caractères minimum)." }
  if (!category) return { ok: false, error: "Choisissez le domaine de votre formation." }
  if (!levels.length) return { ok: false, error: "Choisissez au moins un niveau visé." }
  if (!formats.length) return { ok: false, error: "Choisissez au moins un format de formation." }
  if (!languages.length) return { ok: false, error: "Choisissez au moins une langue d’enseignement." }
  if (!teaching) return { ok: false, error: "Indiquez votre expérience d’enseignement." }
  if (experience.length < 10 || experience.length > 2000) return { ok: false, error: "Décrivez votre expérience dans ce domaine (10 caractères minimum)." }
  if (outline.length > 1500 || notes.length > 1000) return { ok: false, error: "Un des textes facultatifs est trop long." }
  if (example && (example.length > 500 || !/^https:\/\/\S+$/.test(example))) return { ok: false, error: "Le lien d’exemple doit commencer par https://." }
  if (form.get("rights") !== "on") return { ok: false, error: "Confirmez que vous détenez les droits sur les contenus présentés." }

  const optional = {
    duration: choice(form, "duration"), production: choice(form, "production"), start: choice(form, "start"),
    outline, example_url: example, notes,
  }
  return {
    ok: true,
    application: {
      topic, category, levels, formats, languages, audiences: choices(form, "audiences"), teaching, experience,
      ...Object.fromEntries(Object.entries(optional).filter(([, value]) => value)),
      rights_confirmed: true,
    },
  }
}

/** Readable summary of a stored application, for the admin review screen. */
export function describeApplication(details: unknown): [label: string, value: string][] {
  if (!details || typeof details !== "object") return []
  const d = details as Record<string, unknown>
  const list = (group: OptionGroup, key: string) =>
    (Array.isArray(d[key]) ? d[key] as unknown[] : []).map((id) => optionLabel(group, String(id))).join(", ")
  const one = (group: OptionGroup, key: string) => (typeof d[key] === "string" ? optionLabel(group, d[key] as string) : "")
  const free = (key: string) => (typeof d[key] === "string" ? d[key] as string : "")
  return ([
    ["Domaine", one("category", "category")], ["Niveaux", list("levels", "levels")], ["Formats", list("formats", "formats")],
    ["Langues", list("languages", "languages")], ["Public visé", list("audiences", "audiences")],
    ["Expérience d’enseignement", one("teaching", "teaching")], ["Durée envisagée", one("duration", "duration")],
    ["Production", one("production", "production")], ["Début possible", one("start", "start")],
    ["Plan envisagé", free("outline")], ["Message pour INOV", free("notes")],
  ] as [string, string][]).filter(([, value]) => value)
}
