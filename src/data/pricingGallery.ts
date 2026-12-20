import { albums } from "./portfolio"
import { pricingServices } from "./services"

export const gallerySearchKey = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()

export const galleryWorks = albums.flatMap(({ id, client, works }) =>
  works.filter(({ img, videoId }) => img || videoId).map((work, index) => ({
    ...work, key: `${id}:${index}`, albumId: id, client,
  })),
)
export type GalleryWork = (typeof galleryWorks)[number]

// Match individual deliverables, not every item in a client's album.
const category = (name: string) => (work: GalleryWork) => work.category === name
const title = (pattern: RegExp) => (work: GalleryWork) => pattern.test(gallerySearchKey(work.title))
const matching: Partial<Record<number, (work: GalleryWork) => boolean>> = {
  1: category("Branding Complet"),
  2: category("Création de Logo"),
  3: category("Animation de Logo"),
  4: category("Montage Vidéo"),
  5: category("Motion Design"),
  6: category("Packaging Design"),
  7: title(/\betiquettes?\b/),
  9: category("Flyers & Affiches"),
  10: work => ["Affiche Réseaux Sociaux", "Promotion en Ligne"].includes(work.category),
  15: category("Carte de Visite"),
  18: work => work.category === "Flyers & Affiches" && /ceremonie|renaissance|seminaire|congres|concert|soiree/.test(gallerySearchKey(work.title)),
  25: title(/mockup (produit|packaging)/),
  26: work => work.albumId === "daily" && work.title === "Carte Promotionnelle",
  33: title(/\bcharte\b/),
  35: title(/\bpapeterie\b/),
  38: title(/\benseigne\b/),
}

export const galleryCategories = pricingServices.flatMap(({ id, name }) => {
  const match = matching[id]
  if (!match) return []
  const works = galleryWorks.filter(match)
  return works.length ? [{ id, name, works }] : []
})
export const hasGalleryWorks = (id: number) => galleryCategories.some(category => category.id === id)
