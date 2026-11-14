import { describe, it, expect } from "vitest"
import { describeCustomService, describeCatalogService } from "../serviceDescriptions"

describe("describeCustomService", () => {
  it("recognises a box design", () => {
    expect(describeCustomService("Conception de boîte cadeau").desc).toMatch(/plan de découpe/)
  })
  it("ignores accents and case", () => {
    expect(describeCustomService("VECTORISATION d'un dessin").use).toMatch(/sans perte/)
  })
  it("recognises the redesign of an AI creation", () => {
    expect(describeCustomService("Redesign création IA").desc).toMatch(/idée/)
  })
  it("falls back to a generic text", () => {
    const b = describeCustomService("Prestation spéciale xyz")
    expect(b.desc.length).toBeGreaterThan(20)
    expect(b.use.length).toBeGreaterThan(20)
  })
})

describe("describeCatalogService", () => {
  it("reuses the service description and advantage", () => {
    expect(describeCatalogService({ desc: "D", advantage: "A" })).toEqual({ desc: "D", use: "A" })
  })
})
