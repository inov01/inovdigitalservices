import { describe, expect, it } from "vitest"
import { DESIGN_STYLE_ART } from "../../components/orderform/DesignStyleArt"
import { FAMILIES } from "../../data/orderForms/forms"

describe("guided form illustration coverage", () => {
  it("provides a dedicated illustration for every non-video image slot", () => {
    const keys = Object.values(FAMILIES).filter(({ id }) => id !== "video")
      .flatMap(({ steps }) => steps.flatMap(({ choices }) =>
        (choices ?? []).flatMap(({ imageKey }) => imageKey ? [imageKey] : []),
      ))

    expect(keys.length).toBeGreaterThan(0)
    expect(Object.keys(DESIGN_STYLE_ART).sort()).toEqual([...new Set(keys)].sort())
  })
})
