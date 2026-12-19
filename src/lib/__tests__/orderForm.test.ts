import { describe, expect, it } from "vitest"
import { pricingServices } from "../../data/services"
import { FAMILIES, styleCardSlots } from "../../data/orderForms/forms"
import { conversationReply, serviceGuide } from "../../data/orderForms/conversation"
import { ADVICE_ID, buildSteps, essentialCount, estimate, hasQuickQuote, quickQuoteDetails, resolveService, suggestionsFor, summarize, validate } from "../orderForm"

const svc = (id: number) => pricingServices.find((s) => s.id === id)!

describe("order form definitions", () => {
  it("resolves legacy slugs and numeric service ids", () => {
    expect(resolveService("logo")?.id).toBe(2)
    expect(resolveService("flyers")?.id).toBe(9)
    expect(resolveService("27")?.id).toBe(27)
    expect(resolveService("999")).toBeUndefined()
    expect(resolveService("branding")).toBeUndefined()
  })
  it("gives every barème service a form with unique screen ids", () => {
    for (const s of pricingServices) {
      const ids = buildSteps(s, {}).map((q) => q.id)
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids[0]).toBe("intro")
      expect(ids.at(-1)).toBe("recap")
    }
  })
  it("uses valid, unique, short image keys for admin-editable style cards", () => {
    const keys = styleCardSlots().map((s) => s.key)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys.length + 4).toBeLessThanOrEqual(60)
    for (const k of keys) expect(k).toMatch(/^[a-z][A-Za-z0-9]{1,40}$/)
    expect(Object.keys(FAMILIES)).toEqual(["logo", "flyers", "video", "motion", "generic"])
  })
})

describe("estimate", () => {
  it("starts from the barème price of the chosen formula", () => {
    expect(estimate(svc(2), {}).total).toBe(111)
    expect(estimate(svc(2), { tier: "essentiel" }).base).toBe(Math.round(111 * 0.7))
  })
  it("adds the barème deltas of selected options", () => {
    const answers = { "opt.rush": ["rush"], "opt.usage": ["exclusive"], "opt.moreRevisions": ["plus2"] }
    expect(estimate(svc(2), answers).extras).toBe(20 + 60 + 10)
  })
  it("never invents a price for quote-only services", () => {
    expect(estimate(svc(17), {}).quoteOnly).toBe(true)
    expect(estimate(svc(17), {}).total).toBe(0)
  })
})

describe("quick quote", () => {
  const input = { deadline: "flexible", description: "  Logo pour ma boutique. ", email: " contact@example.test " }

  it("is available only for the four priority services", () => {
    expect(pricingServices.filter(hasQuickQuote).map((service) => service.id)).toEqual([2, 4, 5, 9])
    expect(quickQuoteDetails(svc(17), input)).toBeNull()
  })

  it("validates a short request without requiring a name or formula", () => {
    const details = quickQuoteDetails(svc(2), input)
    expect(details?.email).toBe("contact@example.test")
    expect(details?.description).toBe("Logo pour ma boutique.")
    expect(Object.keys(details ?? {})).toEqual(["deadline", "description", "email"])
    for (const bad of [{ deadline: "" }, { description: "   " }, { description: "x".repeat(1001) }, { email: "bad" }]) {
      expect(quickQuoteDetails(svc(2), { ...input, ...bad })).toBeNull()
    }
  })
})

describe("conversation", () => {
  it("responds to recognized choices only and explains delivery by service", () => {
    expect(conversationReply("flyerUse", "event")).toContain("date et le lieu")
    expect(conversationReply("goal", ["other", "sell"])).toContain("commander")
    expect(conversationReply("videoFootage", "no")).not.toBe(conversationReply("videoFootage", "yes"))
    expect(conversationReply("projectName", "Client test")).toBeUndefined()
    expect(conversationReply("deadline", "constructor")).toBeUndefined()
    expect(serviceGuide(4).delivery).toContain("premier montage")
  })
})

describe("validation and summary", () => {
  const steps = buildSteps(svc(2), {})
  const q = (id: string) => steps.find((s) => s.id === id)!
  it("enforces required answers, limits and https links", () => {
    expect(validate(q("projectName"), {})).not.toBe("")
    expect(validate(q("projectName"), { projectName: "Soleil" })).toBe("")
    expect(validate(q("personality"), { personality: ["a", "b", "c", "d"] })).not.toBe("")
    expect(validate(q("references"), { references: ["http://x.com"] })).not.toBe("")
    expect(validate(q("references"), { references: ["https://x.com"] })).toBe("")
    expect(validate(q("references"), { references: Array(6).fill("https://x.com") })).not.toBe("")
    expect(validate(q("contact"), { "contact.name": "A", "contact.email": "nope" })).not.toBe("")
    expect(validate(q("contact"), { "contact.name": "A", "contact.email": "a@b.co" })).toBe("")
  })
  it("ranks card choices and adapts suggestions to the brand personality", () => {
    const text = summarize(svc(2), { logoStyle: ["minimal", "geometric"] }).find((r) => r.title.startsWith("Quels styles"))
    expect(text?.value).toBe("1. Minimaliste, 2. Géométrique")
    expect(suggestionsFor(q("logoStyle"), { personality: ["luxurious"] })[0].value).toEqual(["luxe", "minimal", "geometric"])
  })
  it("keeps the essentials short, asks for contact before the optional part, and accepts an advice answer", () => {
    for (const s of pricingServices) {
      const steps = buildSteps(s, {})
      const refine = steps.findIndex((x) => x.type === "refine")
      expect(essentialCount(steps)).toBeLessThanOrEqual(8)
      expect(steps[refine - 1].type).toBe("contact")
      expect(steps.slice(1, refine - 1).every((x) => x.required)).toBe(true)
      expect(steps.slice(refine + 1, -1).some((x) => x.required)).toBe(false)
    }
    expect(validate(buildSteps(svc(2), {}).find((x) => x.id === "logoStyle")!, { logoStyle: [ADVICE_ID] })).toBe("")
    expect(summarize(svc(2), { logoStyle: [ADVICE_ID] }).find((r) => r.title.startsWith("Quels styles"))?.value).toContain("conseiller par INOV")
  })
})
