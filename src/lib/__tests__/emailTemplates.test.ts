import { readFile } from "node:fs/promises"
import sharp from "sharp"
import { expect, it } from "vitest"
import {
  addDocumentEmailHeader, buildFollowUpHtml, buildProformaEmailHtml, emailLogoUrl, renderEmail,
} from "../../../supabase/functions/make-server-df4bb120/emailTemplates"

const brand = { siteUrl: "https://example.com/" }

it.each(["dark", "light"] as const)("matches the %s banner with a transparent PNG", async (theme) => {
  const url = emailLogoUrl(brand.siteUrl, theme)
  const html = renderEmail({ ...brand, theme }, { title: "Test" })
  expect(html).toContain(`src="${url}"`)
  expect(html).toContain(theme === "dark" ? 'bgcolor="#171717"' : 'bgcolor="#ffffff"')
  const png = await readFile(`public${new URL(url).pathname}`)
  const image = sharp(png)
  expect((await image.metadata()).hasAlpha).toBe(true)
  expect((await image.stats()).channels[3]).toMatchObject({ min: 0, max: 255 })
})

it("escapes user fields, preserves line breaks and ignores unsupported actions", () => {
  const html = renderEmail(brand, {
    title: "<Client>", paragraphs: ["Première ligne\n<message>"],
    details: [["Contact", '"Camille"']],
    action: { label: "Ouvrir", href: "javascript:alert(1)" },
  })
  expect(html).toContain("&lt;Client&gt;")
  expect(html).toContain("Première ligne<br>&lt;message&gt;")
  expect(html).toContain("&quot;Camille&quot;")
  expect(html).not.toContain("javascript:")
})

it("adds a masthead without rewriting the original document", () => {
  const original = '<!doctype html><html lang="fr"><body style="margin:0"><p>120 USD</p></body></html>'
  const html = addDocumentEmailHeader(brand, original)
  expect(html.replace(/<table[^>]*>[\s\S]*?<\/table>/, "")).toBe(original)
})

it("still supports inline PNG and HTML versions of the proforma", () => {
  const details = { first: "Camille", no: "PF-01", totalStr: "120 USD" }
  const image = buildProformaEmailHtml(brand, { ...details, hasPng: true })
  expect(image).toContain('src="cid:proforma-png"')
  expect(image).toContain("120 USD")
  const html = buildProformaEmailHtml(brand, { ...details, hasPng: false, documentHtml: "<html><body><p>Document intact</p></body></html>" })
  expect(html).toContain("<p>Document intact</p>")
  expect(html).not.toContain("cid:proforma-png")
  expect(html).not.toContain("jointe à ce message")
})

it("keeps the language and opt-out in automatic reminders", () => {
  const html = buildFollowUpHtml(brand, "+1 202 555 0104", { name: "Camille", lang: "ht", total: 120, currency: "USD" }, 2)
  expect(html).toContain('lang="ht"')
  expect(html).toContain("DÈNYE RAPÈL")
  expect(html).toContain("120 USD")
  expect(html).toContain("https://wa.me/12025550104")
  expect(html).toContain("STOP")
})
