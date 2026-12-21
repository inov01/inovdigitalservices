import { useEffect, useState } from "react"
import { CheckCircle2, GraduationCap } from "lucide-react"
import { Link } from "react-router"
import type { Lang } from "../i18n/translations"
import { supabase } from "../lib/supabaseClient"

const fr = {
  title: "Mes formations",
  student: "Compte étudiant",
  empty: "Vous n’avez pas encore de formation dans votre compte.",
  browse: "Voir le catalogue",
  join: "Activer l’accès gratuit",
  active: "Accès actif",
  verify: "Confirmez votre adresse e-mail pour activer une formation gratuite.",
  error: "Impossible de charger vos formations.",
  joinError: "Cet accès n’a pas pu être activé. Réessayez ou contactez INOV.",
  retry: "Réessayer",
}

const COPY: Record<Lang, typeof fr> = {
  fr,
  en: { title: "My courses", student: "Student account", empty: "You don't have any courses in your account yet.", browse: "Browse courses", join: "Activate free access", active: "Access active", verify: "Confirm your email address to activate a free course.", error: "Could not load your courses.", joinError: "Access couldn't be activated. Try again or contact INOV.", retry: "Try again" },
  es: { title: "Mis cursos", student: "Cuenta de estudiante", empty: "Aún no tienes cursos en tu cuenta.", browse: "Ver el catálogo", join: "Activar acceso gratuito", active: "Acceso activo", verify: "Confirma tu correo electrónico para activar un curso gratuito.", error: "No se pudieron cargar tus cursos.", joinError: "No se pudo activar el acceso. Inténtalo de nuevo o contacta con INOV.", retry: "Reintentar" },
  ht: { title: "Fòmasyon mwen yo", student: "Kont etidyan", empty: "Ou poko gen okenn fòmasyon nan kont ou.", browse: "Gade katalòg la", join: "Aktive aksè gratis", active: "Aksè aktive", verify: "Konfime adrès imèl ou pou aktive yon fòmasyon gratis.", error: "Nou pa t ka chaje fòmasyon ou yo.", joinError: "Aksè a pa t aktive. Eseye ankò oswa kontakte INOV.", retry: "Eseye ankò" },
  pt: { title: "Meus cursos", student: "Conta de estudante", empty: "Você ainda não tem cursos na sua conta.", browse: "Ver catálogo", join: "Ativar acesso gratuito", active: "Acesso ativo", verify: "Confirme seu e-mail para ativar um curso gratuito.", error: "Não foi possível carregar seus cursos.", joinError: "Não foi possível ativar o acesso. Tente novamente ou entre em contato com a INOV.", retry: "Tentar novamente" },
  it: { title: "I miei corsi", student: "Account studente", empty: "Non hai ancora corsi nel tuo account.", browse: "Sfoglia il catalogo", join: "Attiva l’accesso gratuito", active: "Accesso attivo", verify: "Conferma il tuo indirizzo e-mail per attivare un corso gratuito.", error: "Impossibile caricare i tuoi corsi.", joinError: "Impossibile attivare l’accesso. Riprova o contatta INOV.", retry: "Riprova" },
  de: { title: "Meine Kurse", student: "Lernkonto", empty: "Du hast noch keine Kurse in deinem Konto.", browse: "Kurskatalog ansehen", join: "Kostenlosen Zugang aktivieren", active: "Zugang aktiv", verify: "Bestätige deine E-Mail-Adresse, um einen kostenlosen Kurs zu aktivieren.", error: "Deine Kurse konnten nicht geladen werden.", joinError: "Der Zugang konnte nicht aktiviert werden. Versuche es erneut oder kontaktiere INOV.", retry: "Erneut versuchen" },
  ar: { title: "دوراتي", student: "حساب طالب", empty: "لا توجد دورات في حسابك بعد.", browse: "عرض الكتالوج", join: "تفعيل الوصول المجاني", active: "الوصول مفعّل", verify: "أكّد بريدك الإلكتروني لتفعيل دورة مجانية.", error: "تعذّر تحميل دوراتك.", joinError: "تعذّر تفعيل الوصول. حاول مجدداً أو تواصل مع INOV.", retry: "إعادة المحاولة" },
}

type LearningAccount = {
  role: "user" | "student"
  emailVerified: boolean
  courses: { id: string; title: string; status: "enrolled" | "available" }[]
}

export default function StudentCourses({ lang }: { lang: Lang }) {
  const copy = COPY[lang]
  const [account, setAccount] = useState<LearningAccount | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [joinError, setJoinError] = useState(false)
  const [joining, setJoining] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let current = true
    void supabase.rpc("get_learning_account").then(({ data, error }) => {
      if (!current) return
      if (!error) setAccount(data as LearningAccount)
      // The existing account still works if the migration is not applied yet.
      else if (error.code !== "PGRST202") setLoadError(true)
    })
    return () => { current = false }
  }, [revision])

  async function join(courseId: string) {
    setJoining(true)
    setJoinError(false)
    try {
      const { data, error } = await supabase.rpc("join_free_learning_course", { course_id: courseId })
      if (error) setJoinError(true)
      else setAccount(data as LearningAccount)
    } catch {
      setJoinError(true)
    } finally {
      setJoining(false)
    }
  }

  if (!account && !loadError) return null

  return (
    <section className="card mb-7 p-5 sm:p-7" aria-labelledby="student-courses-title">
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <GraduationCap size={21} className="text-[var(--ds-accent-text)]" aria-hidden="true" />
        <h2 id="student-courses-title" className="text-xl font-extrabold">{copy.title}</h2>
        {account?.role === "student" && (
          <span className="rounded-full bg-[var(--ds-accent-a10)] px-2.5 py-1 text-xs font-bold text-[var(--ds-accent-text)]">{copy.student}</span>
        )}
      </div>
      {loadError ? (
        <div>
          <p role="alert" className="mb-2 text-sm text-[var(--ds-text-sec)]">{copy.error}</p>
          <button type="button" className="text-sm font-bold text-[var(--ds-accent-text)] underline" onClick={() => { setLoadError(false); setRevision((n) => n + 1) }}>{copy.retry}</button>
        </div>
      ) : account && (
        <>
          {account.courses.length ? (
            <ul className="divide-y divide-[var(--ds-border)]">
              {account.courses.map((course) => (
                <li key={course.id} className="flex flex-wrap items-center justify-between gap-2.5 py-3">
                  <span className="min-w-0 break-words font-semibold">{course.title}</span>
                  {course.status === "enrolled" ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ds-success)]">
                      <CheckCircle2 size={16} aria-hidden="true" /> {copy.active}
                    </span>
                  ) : account.emailVerified && (
                    <button type="button" className="btn-orange" disabled={joining} onClick={() => void join(course.id)}>
                      {copy.join}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="mb-2 text-sm text-[var(--ds-text-sec)]">{copy.empty}</p>
              <Link className="text-sm font-bold text-[var(--ds-accent-text)] underline" to="/formation">{copy.browse}</Link>
            </>
          )}
          {!account.emailVerified && account.courses.some((course) => course.status === "available") && (
            <p className="text-sm text-[var(--ds-text-sec)]">{copy.verify}</p>
          )}
          {joinError && <p role="alert" className="mt-2 text-sm text-[var(--ds-text-sec)]">{copy.joinError}</p>}
        </>
      )}
    </section>
  )
}
