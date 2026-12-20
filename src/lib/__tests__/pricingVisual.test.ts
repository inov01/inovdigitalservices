import { expect, it } from "vitest"
import { hasDedicatedPricingVisual } from "../../components/PricingVisual"
import { pricingServices } from "../../data/services"

it("assigns a thumbnail to every service in the pricing catalogue", () => {
  expect(pricingServices.filter(({ id }) => !hasDedicatedPricingVisual(id))).toEqual([])
})
