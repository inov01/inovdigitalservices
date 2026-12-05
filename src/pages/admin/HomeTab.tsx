import {
  Inbox, Wallet, TrendingUp, Check, Users, ArrowRight, MessageSquareQuote,
  FileText, Send, Sparkles, UserRound, RefreshCw, CheckCircle2, Link2,
} from "lucide-react"
import { type Tab } from "./nav"

const card: React.CSSProperties = {
  background: "var(--ds-bg-card)", border: "1px solid var(--ds-border)",
  borderRadius: "var(--r-lg)",
}

export interface HomeStats {
  total: number; newCount: number; pipeline: number; won: number; subs: number; payPending: number
}

function greeting() {
  const h = new Date().getHours()
  return h < 5 ? "Bonne nuit" : h < 18 ? "Bonjour" : "Bonsoir"
}

// Overview: answers "what needs me now?" first (priority queue), then "how are we
// doing?" (four key numbers), then shortcuts to the most frequent jobs.
export default function HomeTab({ stats, pendingReviews, loading, onRefresh, onGo }: {
  stats: HomeStats
  pendingReviews: number
  loading: boolean
  onRefresh: () => void
  onGo: (key: Tab) => void
}) {
  const priorities = ([
    { n: stats.newCount, icon: <Inbox size={20} />, title: (n: number) => `${n} nouvelle${n > 1 ? "s" : ""} demande${n > 1 ? "s" : ""} de devis`, cta: "Répondre", go: "leads" as Tab },
    { n: stats.payPending, icon: <Wallet size={20} />, title: (n: number) => `${n} paiement${n > 1 ? "s" : ""} à vérifier`, cta: "Vérifier", go: "payments" as Tab },
    { n: pendingReviews, icon: <MessageSquareQuote size={20} />, title: (n: number) => `${n} avis client${n > 1 ? "s" : ""} à modérer`, cta: "Modérer", go: "reviews" as Tab },
  ]).filter((p) => p.n > 0)

  const metrics: { icon: React.ReactNode; label: string; value: string | number; go: Tab }[] = [
    { icon: <TrendingUp size={17} />, label: "Pipeline en cours", value: `$${stats.pipeline.toLocaleString("en-US")}`, go: "leads" },
    { icon: <Check size={17} />, label: "Chiffre gagné", value: `$${stats.won.toLocaleString("en-US")}`, go: "leads" },
    { icon: <Inbox size={17} />, label: "Demandes reçues", value: stats.total, go: "leads" },
    { icon: <Users size={17} />, label: "Abonnés newsletter", value: stats.subs, go: "newsletter" },
  ]

  const quick: { icon: React.ReactNode; label: string; hint: string; go: Tab }[] = [
    { icon: <FileText size={18} />, label: "Créer une proforma", hint: "PDF ou PNG en 1 minute", go: "documents" },
    { icon: <Send size={18} />, label: "Lancer une campagne", hint: "E-mail à vos abonnés", go: "campaigns" },
    { icon: <Sparkles size={18} />, label: "Assistant IA", hint: "Rédiger, reformuler", go: "assistant" },
    { icon: <Link2 size={18} />, label: "Liens à partager", hint: "Pour vos clients", go: "links" },
  ]

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ds-text-faint)", textTransform: "capitalize", marginBottom: 6 }}>{today}</div>
          <h1 style={{ fontSize: 32, fontWeight: 800, fontFamily: "var(--font-space), sans-serif", margin: 0, letterSpacing: "-0.015em", lineHeight: 1.1 }}>
            {greeting()}, Ben-vino
          </h1>
          <p style={{ color: "var(--ds-text-muted)", margin: "10px 0 0", fontSize: 15.5 }}>
            {priorities.length > 0 ? "Voici ce qui attend votre réponse." : "Tout est à jour. Beau travail."}
          </p>
        </div>
        <button className="adm-refresh" onClick={onRefresh} aria-label="Actualiser les données">
          <RefreshCw size={15} aria-hidden="true" style={loading ? { animation: "spin 0.8s linear infinite" } : undefined} /><span>Actualiser</span>
        </button>
      </div>

      {/* 1. What needs me now */}
      <section aria-label="À traiter">
        {priorities.length > 0 ? (
          <div style={{ display: "grid", gap: 12 }}>
            {priorities.map((p) => (
              <button key={p.go} onClick={() => onGo(p.go)} className="adm-row" style={{
                display: "flex", alignItems: "center", gap: 16, cursor: "pointer", textAlign: "start", fontFamily: "inherit", color: "inherit",
                border: "1px solid var(--ds-accent-a25)", background: "var(--ds-accent-tint-grad)", borderRadius: "var(--r-lg)", padding: "16px 20px", minHeight: 68,
              }}>
                <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: "var(--r-md)", display: "grid", placeItems: "center", background: "var(--ds-accent-a15)", color: "var(--ds-accent)" }}>{p.icon}</span>
                <span style={{ flex: 1, fontWeight: 700, fontSize: 16.5 }}>{p.title(p.n)}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 14, color: "var(--ds-accent)" }}>{p.cta}<ArrowRight size={16} /></span>
              </button>
            ))}
          </div>
        ) : (
          <div style={{ ...card, padding: "22px 24px", display: "flex", alignItems: "center", gap: 14 }}>
            <CheckCircle2 size={26} style={{ color: "var(--ds-success-on-dark)" }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Rien à traiter pour l'instant</div>
              <div style={{ color: "var(--ds-text-muted)", fontSize: 14, marginTop: 2 }}>Les nouvelles demandes et paiements apparaîtront ici.</div>
            </div>
          </div>
        )}
      </section>

      {/* 2. How are we doing */}
      <section aria-label="Chiffres clés">
        <h2 style={hd}>Vue d'ensemble</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14 }}>
          {metrics.map((m) => (
            <button key={m.label} onClick={() => onGo(m.go)} className="adm-row" style={{
              ...card, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 14, cursor: "pointer", textAlign: "start", fontFamily: "inherit", color: "inherit",
            }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--ds-text-muted)", fontSize: 13.5, fontWeight: 600 }}>{m.icon}{m.label}</span>
              <span style={{ fontSize: 30, fontWeight: 800, fontFamily: "var(--font-space), sans-serif", lineHeight: 1 }}>{m.value}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Shortcuts */}
      <section aria-label="Actions rapides">
        <h2 style={hd}>Actions rapides</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
          {quick.map((a) => (
            <button key={a.label} onClick={() => onGo(a.go)} className="adm-row" style={{
              ...card, display: "flex", alignItems: "center", gap: 14, cursor: "pointer", textAlign: "start", fontFamily: "inherit", color: "inherit", padding: "14px 16px", minHeight: 68,
            }}>
              <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: "var(--r-md)", display: "grid", placeItems: "center", background: "var(--ds-bg-sec)", color: "var(--ds-accent)" }}>{a.icon}</span>
              <span><span style={{ display: "block", fontWeight: 700, fontSize: 15 }}>{a.label}</span><span style={{ display: "block", fontSize: 13, color: "var(--ds-text-muted)", marginTop: 2 }}>{a.hint}</span></span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Personal portfolio promo */}
      <button onClick={() => onGo("cv")} className="adm-row" style={{
        ...card, display: "flex", alignItems: "center", gap: 18, cursor: "pointer", textAlign: "start", fontFamily: "inherit", color: "inherit", padding: "20px 22px", flexWrap: "wrap",
      }}>
        <span style={{ width: 52, height: 52, flexShrink: 0, borderRadius: "var(--r-md)", display: "grid", placeItems: "center", background: "var(--ds-accent-grad)", color: "#fff" }}><UserRound size={24} /></span>
        <span style={{ flex: "1 1 260px" }}>
          <span style={{ display: "block", fontWeight: 800, fontSize: 17, fontFamily: "var(--font-space), sans-serif" }}>Votre portfolio pour les recruteurs</span>
          <span style={{ display: "block", fontSize: 14, color: "var(--ds-text-muted)", marginTop: 3 }}>Copiez votre lien personnel, téléchargez votre CV et votre portfolio PDF.</span>
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 800, fontSize: 14, color: "var(--ds-accent)" }}>Ouvrir<ArrowRight size={16} /></span>
      </button>
    </div>
  )
}

const hd: React.CSSProperties = { fontSize: 12, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 12px", color: "var(--ds-text-faint)" }
