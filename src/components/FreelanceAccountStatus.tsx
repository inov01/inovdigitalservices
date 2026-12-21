import { useEffect, useState } from "react"
import { Link } from "react-router"
import { supabase } from "../lib/supabaseClient"
import { FREELANCE_STATUS, type FreelanceStatus } from "../lib/freelance"
import InstructorAccount from "./InstructorAccount"

export default function FreelanceAccountStatus({ withInstructor = true }: { withInstructor?: boolean }) {
  const [status, setStatus] = useState<FreelanceStatus | null | undefined>(undefined)
  useEffect(() => {
    let active = true
    void supabase.from("freelance_profiles").select("status").maybeSingle().then(({ data, error }) => {
      if (active && !error) setStatus(data ? data.status as FreelanceStatus : null)
    })
    return () => { active = false }
  }, [])
  if (status === undefined) return null
  return (
    <section lang="fr" className="card mb-7 p-5 sm:p-7" aria-labelledby="freelance-account-title">
      <h2 id="freelance-account-title" className="mb-2 text-xl font-extrabold">Mon espace collaborateur</h2>
      {status && <p className="mb-2 text-sm">Statut de votre candidature : <strong>{FREELANCE_STATUS[status]}</strong></p>}
      <Link to="/collaborateur" className="text-sm font-bold text-[var(--ds-accent-text)] underline">
        {status ? "Voir l’espace collaborateur" : "Candidater aux missions INOV"}
      </Link>
      {status === "approved" && withInstructor && <InstructorAccount />}
    </section>
  )
}
