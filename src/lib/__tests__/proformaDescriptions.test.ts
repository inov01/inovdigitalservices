import { vi } from "vitest"
vi.stubGlobal("location", { origin: "http://x" })
import { it, expect } from "vitest"
import { buildProformaHtml } from "../../pages/admin/shared"
it("renders descriptions", () => {
  const html = buildProformaHtml({ id: "x", createdAt: new Date().toISOString(), status: "new", source: "proforma", name: "Test", email: "", phone: "", lang: "fr", currency: "USD", region: "", total: 120, deposit: 84, budget: "", message: "", meta: {},
    items: [{ name: "Boîte sur mesure", tier: "", qty: 1, price: 65, desc: "Conception de l'emballage.", use: "Protéger le produit." }, { name: "Autre", qty: 1, price: 55 }] } as never)
  expect(html).toContain("DESCRIPTION DES SERVICES")
  expect(html).toContain("Utilité :")
  expect(html).toContain("Protéger le produit.")
  const none = buildProformaHtml({ id: "x", createdAt: new Date().toISOString(), status: "new", source: "proforma", name: "T", email: "", phone: "", lang: "fr", currency: "USD", region: "", total: 1, deposit: 1, budget: "", message: "", meta: {}, items: [{ name: "A", qty: 1, price: 1 }] } as never)
  expect(none).not.toContain("DESCRIPTION DES SERVICES")
})
