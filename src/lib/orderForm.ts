import { pricingServices, tierValues, type PricingService, type TierKey } from "../data/services"
import { optionsFor, defaultSelection, type ServiceOptionGroup } from "../data/serviceOptions"
import { CLOSING_STEPS, DEADLINE_CHOICES, OPENING_STEPS, familyForService, SLUG_TO_SERVICE } from "../data/orderForms/forms"
import type { Answer, Answers, Question } from "../data/orderForms/types"

export const MAX_FILES = 10
export const MAX_FILE_BYTES = 20 * 1024 * 1024
export const MAX_LINKS = 5

export function resolveService(param: string): PricingService | undefined {
  const id = SLUG_TO_SERVICE[param] ?? (/^\d{1,3}$/.test(param) ? Number(param) : NaN)
  return pricingServices.find((s) => s.id === id)
}

export function hasQuickQuote(service: PricingService): boolean {
  return !service.quoteOnly && Object.values(SLUG_TO_SERVICE).includes(service.id)
}

export function quickQuoteDetails(service: PricingService, input: { deadline: string; description: string; email: string }) {
  const deadline = DEADLINE_CHOICES.find((choice) => choice.id === input.deadline)
  const description = input.description.trim()
  const email = input.email.trim()
  if (!hasQuickQuote(service) || !deadline
    || description.length < 10 || description.length > 1000 || email.length > 200 || !EMAIL.test(email)) return null
  return { deadline, description, email }
}

const asList = (a: Answer | undefined): string[] => (Array.isArray(a) ? a : a ? [a] : [])

function isShown(q: Question, answers: Answers) {
  return !q.showIf || asList(answers[q.showIf.q]).some((v) => q.showIf!.anyOf.includes(v))
}

/** The ordered screens for a service: opening, family steps (option groups expanded), closing. */
export function buildSteps(service: PricingService, answers: Answers): Question[] {
  const groups = optionsFor(service.id, service.type)
  const expand = (q: Question): Question[] =>
    q.id === "__groups"
      ? groups.map((g) => ({
          id: `opt.${g.id}`, type: "optionGroup" as const, groupId: g.id, title: g.label,
          why: g.intro, example: undefined,
        }))
      : [q]
  const [intro, ...opening] = OPENING_STEPS
  const contact = CLOSING_STEPS.find((q) => q.type === "contact")!
  const recap = CLOSING_STEPS.find((q) => q.type === "recap")!
  const rest = [...opening, ...familyForService(service.id).steps.flatMap(expand), ...CLOSING_STEPS.filter((q) => q !== contact && q !== recap)].filter((q) => isShown(q, answers))
  // Essentials first, then contact, then the optional "refine" questions.
  return [intro, ...rest.filter((q) => q.required), contact, REFINE_STEP, ...rest.filter((q) => !q.required), recap]
}

export function groupById(service: PricingService, groupId: string): ServiceOptionGroup | undefined {
  return optionsFor(service.id, service.type).find((g) => g.id === groupId)
}

/** Selection for a barème option group, falling back to its default. */
export function groupSelection(group: ServiceOptionGroup, answers: Answers): string[] {
  const stored = answers[`opt.${group.id}`]
  return Array.isArray(stored) ? stored : (defaultSelection([group])[group.id] ?? [])
}

export const tierOf = (answers: Answers): TierKey => {
  const t = answers.tier
  return t === "essentiel" || t === "premium" ? t : "standard"
}

/** Live estimate in USD: formula price from the barème plus selected option deltas. */
export function estimate(service: PricingService, answers: Answers) {
  const quoteOnly = !!service.quoteOnly
  const base = tierValues(service, tierOf(answers)).price
  const groups = optionsFor(service.id, service.type)
  const extras = groups.reduce((sum, g) => {
    const chosen = groupSelection(g, answers)
    return sum + g.options.filter((o) => chosen.includes(o.id)).reduce((s, o) => s + o.delta, 0)
  }, 0)
  return { quoteOnly, base, extras, total: quoteOnly ? 0 : base + extras }
}

export const ADVICE_ID = "__advice"
export const ADVICE_LABEL = "Je ne sais pas : à conseiller par INOV"
const REFINE_STEP: Question = { id: "refine", type: "refine", title: "Votre demande peut déjà partir" }

/** Number of steps before the optional part: intro excluded, contact included. */
export function essentialCount(steps: Question[]): number {
  const refine = steps.findIndex((q) => q.type === "refine")
  return Math.max(0, refine - 1)
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const isHttps = (v: string) => { try { return new URL(v).protocol === "https:" } catch { return false } }

/** Returns an error message for the current screen, or "" when it can continue. */
export function validate(q: Question, answers: Answers): string {
  const value = answers[q.id]
  const list = asList(value)
  if (q.type === "contact") {
    if (!String(answers["contact.name"] ?? "").trim()) return "Indiquez votre nom."
    if (!EMAIL.test(String(answers["contact.email"] ?? "").trim())) return "Indiquez une adresse e-mail valide."
    return ""
  }
  if (q.type === "links") {
    if (list.length > (q.max ?? MAX_LINKS)) return `${q.max ?? MAX_LINKS} liens maximum.`
    return list.every(isHttps) ? "" : "Chaque lien doit commencer par https://."
  }
  if (q.required && q.type !== "recap" && q.type !== "optionGroup" && q.type !== "files") {
    if (!list.length || !list.some((v) => v.trim())) return "Cette question est obligatoire."
  }
  if (q.max && ["multi", "cards", "colors"].includes(q.type) && list.length > q.max) return `${q.max} choix maximum.`
  return ""
}

/** Plain-text brief lines, one per answered screen, for the admin inbox. */
export function summarize(service: PricingService, answers: Answers): { title: string; value: string }[] {
  const out: { title: string; value: string }[] = []
  for (const q of buildSteps(service, answers)) {
    if (q.type === "recap" || q.type === "files" || q.type === "intro" || q.type === "refine") continue
    let value = ""
    if (q.type === "contact") continue
    if (q.type === "optionGroup") {
      const g = groupById(service, q.groupId!)
      if (g) value = g.options.filter((o) => groupSelection(g, answers).includes(o.id)).map((o) => o.label).join(", ")
    } else if (q.choices) {
      const labels = new Map(q.choices.map((c) => [c.id, c.label]))
      value = asList(answers[q.id]).map((v, i) => (q.type === "cards" && q.max && q.max > 1 ? `${i + 1}. ` : "") + (v === ADVICE_ID ? ADVICE_LABEL : labels.get(v) ?? v)).join(", ")
    } else value = asList(answers[q.id]).join(", ")
    if (value.trim()) out.push({ title: q.title.replace(/\s*\(.*?\)\s*$/, ""), value })
  }
  return out
}

/** Three suggestions for "Je ne sais pas, aide-moi", adapted to an earlier answer when defined. */
export function suggestionsFor(q: Question, answers: Answers) {
  const key = q.suggestBy ? asList(answers[q.suggestBy.q])[0] : undefined
  const adaptive = key ? (q.suggestBy!.map[key] ?? []) : []
  return [...adaptive, ...(q.suggestions ?? [])].slice(0, 3)
}
