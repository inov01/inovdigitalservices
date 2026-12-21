import { describe, expect, it } from "vitest"
import { formationShareLinks, MEMBERSHIP_LINKS } from "../shareLinks"

describe("share links", () => {
  it("links each kind of applicant to a page that exists", () => {
    expect(MEMBERSHIP_LINKS.map((l) => l.path)).toEqual([
      "/collaborateur", "/compte?espace=formateur", "/compte?espace=ambassadeur", "/compte?espace=etudiant",
    ])
  })

  it("builds one registration link per formation, ordered, using the share slug when there is one", () => {
    const links = formationShareLinks([
      { id: "b2", title: "Zèbre", free: false, order: 2 },
      { id: "a1", slug: "logo-a1", title: "Logo", free: true, order: 1 },
      { id: "c3", slug: "vidéo é/c3", title: "Brouillon", free: true, published: false, order: 2 },
    ])
    expect(links.map((l) => l.path)).toEqual(["/formation/logo-a1", "/formation/vid%C3%A9o%20%C3%A9%2Fc3", "/formation/b2"])
    expect(links[0]).toMatchObject({ hint: "Gratuite", message: expect.stringContaining("« Logo » (gratuite)") })
    expect(links[1].hint).toBe("Gratuite, brouillon, non visible")
    expect(links[2].hint).toBe("Payante")
  })

  it("returns nothing when there is no formation", () => {
    expect(formationShareLinks([])).toEqual([])
  })
})
