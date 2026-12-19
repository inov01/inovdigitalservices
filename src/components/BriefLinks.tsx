import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import { useSettings } from "../context/AppSettings"
import { allBriefServices, briefStr } from "../data/briefs"

// Section heading copy per language. The per-service names come from briefStr().
const COPY: Record<string, { tag: string; title: string; subtitle: string; cta: string }> = {
  fr: { tag: "Parlons de votre projet", title: "Qu’aimeriez-vous créer ?", subtitle: "Choisissez un service. On vous explique ce qu’il peut apporter à votre projet, puis on vous aide à décrire votre idée.", cta: "Remplir le brief" },
  en: { tag: "Project briefs", title: "Start your project", subtitle: "Pick your service and fill in a detailed brief, we get back to you with a tailored proposal.", cta: "Fill the brief" },
  es: { tag: "Formularios de brief", title: "Empieza tu proyecto", subtitle: "Elige tu servicio y completa un brief detallado, te respondemos con una propuesta a medida.", cta: "Completar el brief" },
  ht: { tag: "Fòm brief", title: "Kòmanse pwojè ou", subtitle: "Chwazi sèvis ou epi ranpli yon brief detaye, n ap reponn ou ak yon pwopozisyon sou mezi.", cta: "Ranpli brief la" },
  pt: { tag: "Formulários de brief", title: "Comece o seu projeto", subtitle: "Escolha o seu serviço e preencha um brief detalhado, respondemos com uma proposta personalizada.", cta: "Preencher o brief" },
  it: { tag: "Moduli di brief", title: "Avvia il tuo progetto", subtitle: "Scegli il tuo servizio e compila un brief dettagliato, ti rispondiamo con una proposta su misura.", cta: "Compila il brief" },
  de: { tag: "Projekt-Briefings", title: "Starten Sie Ihr Projekt", subtitle: "Wählen Sie Ihren Service und füllen Sie ein detailliertes Briefing aus, wir melden uns mit einem maßgeschneiderten Angebot.", cta: "Briefing ausfüllen" },
  ar: { tag: "نماذج الموجز", title: "ابدأ مشروعك", subtitle: "اختر خدمتك واملأ موجزًا مفصلاً, سنعود إليك باقتراح مُخصّص.", cta: "املأ الموجز" },
}

const GUIDED = ["logo", "flyers", "video", "motion"]
const OTHER = { fr: "Autres services", en: "Other services", es: "Otros servicios", ht: "Lòt sèvis", pt: "Outros serviços", it: "Altri servizi", de: "Weitere Leistungen", ar: "خدمات أخرى" }

export default function BriefLinks() {
  const { lang } = useSettings()
  const c = COPY[lang] ?? COPY.fr
  const t = briefStr(lang)
  const services = allBriefServices()

  function renderCards(items: typeof services, guided = false) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {items.map(({ slug, icon: Icon }) => (
            <Link
              key={slug}
              to={`/brief/${slug}${guided ? "?format=rapide" : ""}`}
              className="brief-card"
              style={{
                display: "flex", alignItems: "center", gap: 14,
                background: "var(--ds-bg-card)", border: "1px solid var(--ds-border)",
                borderRadius: "var(--r-xl)", padding: "18px 20px", textDecoration: "none",
                transition: "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)"
                e.currentTarget.style.boxShadow = "0 14px 34px rgba(0,0,0,0.10)"
                e.currentTarget.style.borderColor = "var(--ds-border-strong)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = ""
                e.currentTarget.style.boxShadow = ""
                e.currentTarget.style.borderColor = "var(--ds-border)"
              }}
            >
              <span style={{ width: 46, height: 46, flexShrink: 0, borderRadius: "var(--r-md)", background: "var(--ds-accent-a08)", border: "1px solid var(--ds-accent-a18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={22} color="var(--ds-accent)" strokeWidth={2} />
              </span>
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: "block", fontFamily: "var(--font-outfit)", fontSize: 15.5, fontWeight: 800, color: "var(--ds-text)", lineHeight: 1.25 }}>
                  {t(`svc.${slug}.name`)}
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 4, fontFamily: "var(--font-outfit)", fontSize: 13, fontWeight: 700, color: "var(--ds-accent-text)" }}>
                  {guided && lang === "fr" ? "Parler de mon projet" : c.cta} <ArrowRight size={14} aria-hidden="true" />
                </span>
              </span>
            </Link>
          ))}
        </div>
    )
  }

  return (
    <section id="briefs" className="scroll-mt-[var(--header-h,80px)]" style={{ background: "var(--ds-bg)", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 var(--section-px)" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ marginBottom: 20 }}>
            <span className="section-tag"><span className="dot-pulse" />{c.tag}</span>
          </div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>{c.title}</h2>
          <p style={{ fontFamily: "var(--font-outfit)", fontSize: 17.6, color: "var(--ds-text-sec)", maxWidth: 560, margin: "0 auto", lineHeight: 1.7 }}>
            {c.subtitle}
          </p>
        </div>
        {renderCards(GUIDED.flatMap((id) => services.filter(({ slug }) => slug === id)), true)}
        <details className="mt-6 rounded-xl border border-[var(--ds-border)] p-4">
          <summary className="cursor-pointer font-bold text-[var(--ds-text)]">{OTHER[lang]}</summary>
          <div className="mt-4">{renderCards(services.filter(({ slug }) => !GUIDED.includes(slug)))}</div>
        </details>
      </div>
    </section>
  )
}
