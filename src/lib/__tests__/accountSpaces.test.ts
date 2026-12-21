import { describe, expect, it } from "vitest"
import { buildSpaceCards, resolveSpace, SPACE_KEYS, SPACE_PARAM, SPACES_LOADING, type SpaceStatuses } from "../accountSpaces"

const settled = (patch: Partial<SpaceStatuses> = {}): SpaceStatuses => ({ freelance: null, learning: null, instructor: false, ...patch })
const card = (s: SpaceStatuses, key: string, ...orders: [number?]) => buildSpaceCards(s, orders.length ? orders[0] : 0).find((c) => c.key === key)!

describe("account spaces", () => {
  it("always lists the five spaces in a stable order", () => {
    expect(buildSpaceCards(SPACES_LOADING, undefined).map((c) => c.key)).toEqual(SPACE_KEYS)
    expect(new Set(Object.values(SPACE_PARAM)).size).toBe(SPACE_KEYS.length)
  })

  it("keeps client and ambassador open, and offers a first request only when none exists", () => {
    expect(card(settled(), "client", 0)).toMatchObject({ action: { kind: "open", target: "client" }, firstRequest: true })
    expect(card(settled(), "client", 3).firstRequest).toBe(false)
    expect(card(settled(), "client", undefined).firstRequest).toBe(false)
    expect(card(settled(), "ambassador").action).toEqual({ kind: "open", target: "ambassador", join: false })
  })

  it("lets a visitor join as a collaborator, then shows the application status", () => {
    expect(card(settled(), "collaborator").action).toEqual({ kind: "link", to: "/collaborateur" })
    expect(card(settled({ freelance: "pending" }), "collaborator")).toMatchObject({ action: { kind: "open" }, chip: "pending" })
    expect(card(settled({ freelance: "approved" }), "collaborator").chip).toBe("active")
    expect(card(settled({ freelance: "rejected" }), "collaborator").chip).toBe("review")
  })

  it("distinguishes students from accounts that can still become one", () => {
    expect(card(settled(), "student").action).toEqual({ kind: "link", to: "/formation" })
    expect(card(settled({ learning: "available" }), "student").action).toEqual({ kind: "open", target: "student", join: true })
    expect(card(settled({ learning: "student" }), "student")).toMatchObject({ action: { kind: "open", join: false }, chip: "active" })
  })

  it("keeps the instructor space on invitation and routes each case sensibly", () => {
    expect(card(settled(), "instructor")).toMatchObject({ inviteOnly: true, action: { kind: "link", to: "/collaborateur" } })
    expect(card(settled({ freelance: "pending" }), "instructor").action).toEqual({ kind: "open", target: "collaborator", join: true })
    expect(card(settled({ freelance: "approved" }), "instructor").action).toEqual({ kind: "link", to: "/#contact" })
    expect(card(settled({ freelance: "approved", instructor: true }), "instructor")).toMatchObject({ action: { kind: "open", target: "instructor" } })
    expect(card({ ...SPACES_LOADING, freelance: null }, "instructor").action).toEqual({ kind: "loading" })
  })

  it("only opens a requested space that exists for this account", () => {
    expect(resolveSpace("client", settled())).toBe("client")
    expect(resolveSpace("collaborateur", settled())).toBe("collaborator")
    expect(resolveSpace("etudiant", settled())).toBeNull()
    expect(resolveSpace("etudiant", settled({ learning: "available" }))).toBe("student")
    expect(resolveSpace("formateur", settled())).toBeNull()
    expect(resolveSpace("formateur", { ...SPACES_LOADING })).toBe("instructor")
    expect(resolveSpace("inconnu", settled())).toBeNull()
    expect(resolveSpace(null, settled())).toBeNull()
  })
})
