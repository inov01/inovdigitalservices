import { describe, expect, it } from "vitest"
import { describeApplication, INSTRUCTOR_OPTIONS, optionLabel, readInstructorApplication } from "../instructorApplication"

function form(entries: [string, string][]) {
  const data = new FormData()
  for (const [key, value] of entries) data.append(key, value)
  return data
}
const required: [string, string][] = [
  ["topic", "Créer un logo"], ["category", "design"], ["levels", "beginner"], ["formats", "live"], ["languages", "fr"],
  ["teaching", "informal"], ["experience", "Dix ans de pratique en studio."], ["rights", "on"],
]

describe("instructor application", () => {
  it("accepts the required questions alone and leaves optional ones out", () => {
    const result = readInstructorApplication(form(required))
    expect(result).toEqual({ ok: true, application: {
      topic: "Créer un logo", category: "design", levels: ["beginner"], formats: ["live"], languages: ["fr"], audiences: [],
      teaching: "informal", experience: "Dix ans de pratique en studio.", rights_confirmed: true,
    } })
  })

  it("keeps optional answers when given and ignores unknown choices", () => {
    const result = readInstructorApplication(form([
      ...required, ["levels", "advanced"], ["levels", "wizard"], ["audiences", "students"], ["duration", "two_to_five"],
      ["production", "need_help"], ["start", "month"], ["outline", "Trois modules."], ["example_url", "https://example.test/cours"],
      ["notes", "Merci"],
    ]))
    expect(result).toMatchObject({ ok: true, application: {
      levels: ["beginner", "advanced"], audiences: ["students"], duration: "two_to_five", production: "need_help",
      start: "month", outline: "Trois modules.", example_url: "https://example.test/cours", notes: "Merci",
    } })
  })

  it.each([
    ["topic", /sujet/], ["category", /domaine/], ["levels", /niveau/], ["formats", /format/], ["languages", /langue/],
    ["teaching", /enseignement/], ["experience", /expérience/], ["rights", /droits/],
  ])("explains a missing %s", (name, message) => {
    const result = readInstructorApplication(form(required.filter(([key]) => key !== name)))
    expect(result.ok).toBe(false)
    expect(!result.ok && result.error).toMatch(message)
  })

  it("refuses an insecure example link and over-long optional text", () => {
    expect(readInstructorApplication(form([...required, ["example_url", "http://example.test"]]))).toMatchObject({ ok: false, error: expect.stringContaining("https://") })
    expect(readInstructorApplication(form([...required, ["notes", "x".repeat(1001)]])).ok).toBe(false)
  })

  it("describes a stored application with readable labels, skipping empty answers", () => {
    const rows = describeApplication({ category: "video", levels: ["beginner", "advanced"], languages: ["ht"], teaching: "years", outline: "Plan", duration: undefined })
    expect(rows).toEqual([
      ["Domaine", "Vidéo et montage"], ["Niveaux", "Débutant, Avancé"], ["Langues", "Créole haïtien"],
      ["Expérience d’enseignement", "Plusieurs années d’enseignement"], ["Plan envisagé", "Plan"],
    ])
    expect(describeApplication(null)).toEqual([])
    expect(optionLabel("levels", "unknown")).toBe("unknown")
  })

  it("keeps every option id unique within its question", () => {
    for (const options of Object.values(INSTRUCTOR_OPTIONS)) {
      expect(new Set(options.map(([id]) => id)).size).toBe(options.length)
    }
  })
})
