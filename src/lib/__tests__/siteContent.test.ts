import { describe, expect, it } from "vitest"
import { applyTextOverrides, flattenTexts } from "../siteContent"

const dict = { hero: { cta: "Commander", slides: [{ title: "Un", sub: "A" }, { title: "Deux", sub: "B" }] }, count: 3 }

describe("site content overrides", () => {
  it("replaces existing strings, including inside arrays, without mutating the original", () => {
    const next = applyTextOverrides(dict, { "hero.cta": "Démarrer", "hero.slides.1.title": "Deuxième" })
    expect(next.hero.cta).toBe("Démarrer")
    expect(next.hero.slides[1].title).toBe("Deuxième")
    expect(dict.hero.cta).toBe("Commander")
  })
  it("ignores unknown paths and non-string values", () => {
    const next = applyTextOverrides(dict, { "hero.missing": "x", count: "9", "a.b.c": "y" })
    expect(next).toEqual(dict)
  })
  it("cannot reach prototype properties", () => {
    applyTextOverrides(dict, { "__proto__.polluted": "yes", "constructor.prototype.polluted": "yes" })
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })
  it("flattens every string with its dotted path", () => {
    expect(flattenTexts(dict)).toEqual({ "hero.cta": "Commander", "hero.slides.0.title": "Un", "hero.slides.0.sub": "A", "hero.slides.1.title": "Deux", "hero.slides.1.sub": "B" })
  })
})
