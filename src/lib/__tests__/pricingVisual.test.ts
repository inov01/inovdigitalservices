import { expect, it } from "vitest"
import { hasDedicatedPricingVisual } from "../../components/PricingVisual"
import { pricingServices } from "../../data/services"
import { galleryCategories, gallerySearchKey, hasGalleryWorks } from "../../data/pricingGallery"

it("assigns a thumbnail to every service in the pricing catalogue", () => {
  expect(pricingServices.filter(({ id }) => !hasDedicatedPricingVisual(id))).toEqual([])
})

it("only links pricing services with relevant, published portfolio works", () => {
  expect(galleryCategories.every(({ works }) => works.length > 0)).toBe(true)
  expect(galleryCategories.find(({ id }) => id === 7)?.works).toEqual(
    expect.arrayContaining([expect.objectContaining({ albumId: "rosie", title: "Étiquette Grenadia Melon" })]),
  )
  expect(hasGalleryWorks(26)).toBe(true)
  expect(hasGalleryWorks(20)).toBe(false)
  expect(gallerySearchKey(" ÉTIQUETTE — Rosie’s ")).toBe("etiquette rosie s")
})
