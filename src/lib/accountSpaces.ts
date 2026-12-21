import type { FreelanceStatus } from "./freelance"

export type SpaceKey = "client" | "ambassador" | "collaborator" | "student" | "instructor"
export const SPACE_KEYS: SpaceKey[] = ["client", "ambassador", "collaborator", "student", "instructor"]

// URL values stay in French, like the rest of the site's routes.
export const SPACE_PARAM: Record<SpaceKey, string> = {
  client: "client", ambassador: "ambassadeur", collaborator: "collaborateur", student: "etudiant", instructor: "formateur",
}

/** `undefined` while loading; `null` when the account has no such space (or it is unavailable). */
export type SpaceStatuses = {
  freelance: FreelanceStatus | null | undefined
  learning: "student" | "available" | null | undefined
  instructor: boolean | undefined
}
export const SPACES_LOADING: SpaceStatuses = { freelance: undefined, learning: undefined, instructor: undefined }

export type SpaceAction =
  | { kind: "loading" }
  | { kind: "open"; target: SpaceKey; join: boolean }
  | { kind: "link"; to: string }

export type SpaceCard = {
  key: SpaceKey
  action: SpaceAction
  chip?: "active" | "pending" | "review"
  /** The client has no request yet: offer a first one. */
  firstRequest?: boolean
  /** Explain that this space is reserved to invited collaborators. */
  inviteOnly?: boolean
}

export function buildSpaceCards(s: SpaceStatuses, orderCount: number | undefined): SpaceCard[] {
  const loading: SpaceAction = { kind: "loading" }
  const cards: SpaceCard[] = [
    { key: "client", action: { kind: "open", target: "client", join: false }, firstRequest: orderCount === 0 },
    { key: "ambassador", action: { kind: "open", target: "ambassador", join: false } },
  ]

  cards.push(s.freelance === undefined
    ? { key: "collaborator", action: loading }
    : s.freelance === null
      ? { key: "collaborator", action: { kind: "link", to: "/collaborateur" } }
      : {
          key: "collaborator", action: { kind: "open", target: "collaborator", join: false },
          chip: s.freelance === "approved" ? "active" : s.freelance === "pending" ? "pending" : "review",
        })

  cards.push(s.learning === undefined
    ? { key: "student", action: loading }
    : s.learning === null
      ? { key: "student", action: { kind: "link", to: "/formation" } }
      : s.learning === "student"
        ? { key: "student", action: { kind: "open", target: "student", join: false }, chip: "active" }
        : { key: "student", action: { kind: "open", target: "student", join: true } })

  if (s.instructor === undefined || s.freelance === undefined) cards.push({ key: "instructor", action: loading })
  else if (s.instructor) cards.push({ key: "instructor", action: { kind: "open", target: "instructor", join: false } })
  else cards.push({
    key: "instructor", inviteOnly: true,
    action: s.freelance === null
      ? { kind: "link", to: "/collaborateur" }
      : s.freelance === "approved"
        ? { kind: "link", to: "/#contact" }
        : { kind: "open", target: "collaborator", join: true },
  })
  return cards
}

/** The space requested in the URL, or null when it is unknown or not available to this account. */
export function resolveSpace(param: string | null, s: SpaceStatuses): SpaceKey | null {
  const key = SPACE_KEYS.find((k) => SPACE_PARAM[k] === param)
  if (!key) return null
  if (key === "student" && s.learning === null) return null
  if (key === "instructor" && s.instructor === false) return null
  return key
}
