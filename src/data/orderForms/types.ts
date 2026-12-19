export type Answer = string | string[]
export type Answers = Record<string, Answer>

export interface Choice {
  id: string
  label: string
  hint?: string
  /** Colour swatches (palette cards). */
  swatch?: string[]
  /** Key of the admin-editable image for this card (see siteContent images). */
  imageKey?: string
}

export interface Suggestion { label: string; value: Answer }

export type QuestionType =
  | "intro" | "refine" | "contact" | "single" | "multi" | "cards" | "colors"
  | "text" | "textarea" | "date" | "links" | "files" | "optionGroup" | "recap"

export interface Condition { q: string; anyOf: string[] }

export interface Question {
  id: string
  type: QuestionType
  title: string
  /** "Pourquoi on vous demande ça" sentence and a concrete example. */
  why?: string
  example?: string
  /** Longer explanation opened by the help button. */
  help?: string
  required?: boolean
  /** Hides "Je ne sais pas, conseillez-moi" when an answer is needed to go on. */
  noAdvice?: boolean
  /** Max selections (multi/cards/colors) or max items (links). */
  max?: number
  placeholder?: string
  choices?: Choice[]
  showIf?: Condition
  /** Three ideas for "Je ne sais pas, aide-moi". */
  suggestions?: Suggestion[]
  /** Suggestions that depend on an earlier answer (first selected value is the key). */
  suggestBy?: { q: string; map: Record<string, Suggestion[]> }
  /** For "optionGroup" steps: the barème option group this screen renders. */
  groupId?: string
}

export interface FormFamily {
  id: string
  label: string
  /** Steps after the shared opening; the token step `__groups` expands to the barème option groups. */
  steps: Question[]
}
