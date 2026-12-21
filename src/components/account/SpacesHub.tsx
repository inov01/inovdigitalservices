import { useEffect, useState, type ReactNode, type RefObject } from "react"
import { Link } from "react-router"
import { ArrowRight, Gift, GraduationCap, Handshake, Loader2, Package, Presentation } from "lucide-react"
import type { Lang } from "../../i18n/translations"
import { supabase } from "../../lib/supabaseClient"
import type { FreelanceStatus } from "../../lib/freelance"
import { buildSpaceCards, SPACES_LOADING, type SpaceCard, type SpaceKey, type SpaceStatuses } from "../../lib/accountSpaces"
import { HUB_COPY } from "./spacesCopy"

const ICONS: Record<SpaceKey, ReactNode> = {
  client: <Package size={22} aria-hidden="true" />,
  ambassador: <Gift size={22} aria-hidden="true" />,
  collaborator: <Handshake size={22} aria-hidden="true" />,
  student: <GraduationCap size={22} aria-hidden="true" />,
  instructor: <Presentation size={22} aria-hidden="true" />,
}

type LearningAccount = { role?: string; courses?: { status?: string }[] }

/** Reads which spaces already exist for this account. A failed read never blocks the page. */
export function useSpaceStatuses(userId: string | undefined): SpaceStatuses {
  const [statuses, setStatuses] = useState<SpaceStatuses>(SPACES_LOADING)
  useEffect(() => {
    setStatuses(SPACES_LOADING)
    if (!userId) return
    let active = true
    void Promise.allSettled([
      supabase.from("freelance_profiles").select("status").maybeSingle(),
      supabase.rpc("get_learning_account"),
      supabase.rpc("get_instructor_account"),
    ]).then(([freelance, learning, instructor]) => {
      if (!active) return
      const f = freelance.status === "fulfilled" && !freelance.value.error ? freelance.value.data : null
      const l = learning.status === "fulfilled" && !learning.value.error ? learning.value.data as LearningAccount | null : null
      const i = instructor.status === "fulfilled" && !instructor.value.error ? instructor.value.data : null
      setStatuses({
        freelance: f ? (f.status as FreelanceStatus) : null,
        learning: !l ? null : l.role === "student" || l.courses?.some((course) => course.status === "enrolled") ? "student" : "available",
        instructor: Boolean(i),
      })
    })
    return () => { active = false }
  }, [userId])
  return statuses
}

const ctaClass = "btn-orange inline-flex min-h-11 items-center justify-center gap-2 no-underline"
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent-text)]"

export default function SpacesHub({ lang, name, statuses, orderCount, onOpen, headingRef }: {
  lang: Lang
  name: string
  statuses: SpaceStatuses
  orderCount: number | undefined
  onOpen: (space: SpaceKey) => void
  headingRef: RefObject<HTMLHeadingElement | null>
}) {
  const t = HUB_COPY[lang] ?? HUB_COPY.fr
  const chipLabel = { active: t.active, pending: t.pending, review: t.review }

  function action(card: SpaceCard) {
    const copy = t[card.key]
    const { action: a } = card
    if (a.kind === "loading") {
      return <span role="status" className="inline-flex min-h-11 items-center gap-2 text-sm text-[var(--ds-text-sec)]"><Loader2 size={16} className="spin" aria-hidden="true" />{t.loading}</span>
    }
    if (a.kind === "link") {
      return <Link to={a.to} className={`${ctaClass} ${focusRing}`}>{copy.join}<ArrowRight size={16} aria-hidden="true" /></Link>
    }
    return (
      <button type="button" onClick={() => onOpen(a.target)} className={`${ctaClass} ${focusRing}`}>
        {a.join ? copy.join : copy.open}<ArrowRight size={16} aria-hidden="true" />
      </button>
    )
  }

  return (
    <>
      <section className="card mb-8 border-s-4 border-s-[var(--ds-accent)] p-6 sm:p-8">
        <h1 ref={headingRef} tabIndex={-1} className="section-title mb-3 outline-none">{t.hello(name)}</h1>
        <p className="max-w-3xl leading-relaxed text-[var(--ds-text-sec)]">{t.intro}</p>
        <p className="mt-3 text-sm font-semibold text-[var(--ds-accent-text)]">{t.note}</p>
      </section>

      <h2 className="mb-4 text-lg font-extrabold">{t.spaces}</h2>
      <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]">
        {buildSpaceCards(statuses, orderCount).map((card) => {
          const copy = t[card.key]
          return (
            <li key={card.key} className="card flex min-w-0 flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--ds-accent-a10)] text-[var(--ds-accent-text)]">{ICONS[card.key]}</span>
                {card.chip && <span className="rounded-full bg-[var(--ds-accent-a10)] px-2.5 py-1 text-xs font-bold text-[var(--ds-accent-text)]">{chipLabel[card.chip]}</span>}
              </div>
              <h3 className="m-0 text-lg font-extrabold">{copy.name}</h3>
              <p className="m-0 text-sm leading-relaxed text-[var(--ds-text-sec)]">{copy.desc}</p>
              {card.inviteOnly && <p className="m-0 text-sm text-[var(--ds-text-sec)]">{t.inviteOnly}</p>}
              <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2">
                {action(card)}
                {card.firstRequest && (
                  <Link to="/#pricing" className={`inline-flex min-h-11 items-center rounded-md text-sm font-bold text-[var(--ds-accent-text)] underline ${focusRing}`}>{copy.join}</Link>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
