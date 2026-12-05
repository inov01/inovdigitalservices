// "CV & Portfolio" admin section: shareable recruiter link, QR-free quick actions,
// and one-click CV / portfolio PDF downloads in French or English.
import { useState } from "react"
import { Check, Copy, ExternalLink, FileText, BookOpen, Loader2, Download, Share2, Mail, MessageCircle } from "lucide-react"
import { PROFILE, PORTFOLIO_PATH, ownAlbums, type PLang } from "../../data/profile"
import { downloadCvPdf, downloadPortfolioPdf } from "../../lib/profilePdf"
import { card, btn, btnPrimary } from "./shared"

export default function ProfilTab() {
  const [lang, setLang] = useState<PLang>("fr")
  const [busy, setBusy] = useState<"cv" | "pdf" | null>(null)
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")
  const link = `${window.location.origin}${PORTFOLIO_PATH}`
  const works = ownAlbums.reduce((n, a) => n + a.works.length, 0)

  async function run(kind: "cv" | "pdf") {
    if (busy) return
    setBusy(kind); setProgress(0); setError("")
    try {
      if (kind === "cv") await downloadCvPdf(lang)
      else await downloadPortfolioPdf(lang, (d, t) => setProgress(Math.round((d / t) * 100)))
    } catch (e) {
      console.error(e)
      setError("Le téléchargement a échoué. Réessayez dans un instant.")
    } finally { setBusy(null) }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* ignore */ }
  }

  const share = encodeURIComponent(`${PROFILE.name}, ${PROFILE.role[lang]}: ${link}`)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Shareable link */}
      <section style={{ ...card, padding: 24, background: "var(--ds-accent-tint-grad)", borderColor: "var(--ds-accent-a25)" }}>
        <div style={eyebrow}>Étape 1 · Votre lien</div>
        <h2 style={h2}>Une page dédiée, à envoyer aux recruteurs</h2>
        <p style={muted}>Page indépendante du site de l'agence, en français et en anglais, avec vos {ownAlbums.length} projets, votre parcours et vos contacts.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16, alignItems: "stretch" }}>
          <div style={{ flex: "1 1 280px", minWidth: 0, display: "flex", alignItems: "center", padding: "0 14px", minHeight: 46, borderRadius: "var(--r-md)", border: "1px solid var(--ds-border)", background: "var(--ds-bg)", fontFamily: "var(--font-space), monospace", fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link}</div>
          <button style={{ ...btnPrimary, minHeight: 46 }} onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Lien copié" : "Copier le lien"}</button>
          <a href={PORTFOLIO_PATH} target="_blank" rel="noreferrer" style={{ ...btn, minHeight: 46, textDecoration: "none" }}><ExternalLink size={16} />Prévisualiser</a>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
          <a href={`https://wa.me/?text=${share}`} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: "none" }}><MessageCircle size={15} />Envoyer par WhatsApp</a>
          <a href={`mailto:?subject=${encodeURIComponent(`Portfolio, ${PROFILE.name}`)}&body=${share}`} style={{ ...btn, textDecoration: "none" }}><Mail size={15} />Envoyer par e-mail</a>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer" style={{ ...btn, textDecoration: "none" }}><Share2 size={15} />LinkedIn</a>
        </div>
      </section>

      {/* Downloads */}
      <section style={{ ...card, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={eyebrow}>Étape 2 · Vos documents</div>
            <h2 style={h2}>Télécharger en PDF</h2>
          </div>
          <div role="group" aria-label="Langue des documents" style={{ display: "inline-flex", padding: 3, borderRadius: "var(--r-full)", border: "1px solid var(--ds-border)", background: "var(--ds-bg-sec)" }}>
            {([["fr", "Français"], ["en", "English"]] as [PLang, string][]).map(([k, l]) => (
              <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)} style={{
                border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: 13.5, fontWeight: 700, padding: "8px 16px", minHeight: 36,
                borderRadius: "var(--r-full)", background: lang === k ? "var(--ds-accent)" : "transparent", color: lang === k ? "#fff" : "var(--ds-text-sec)",
              }}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, marginTop: 18 }}>
          <DocCard icon={<FileText size={22} />} title="CV" meta="Format A4 · texte sélectionnable, lisible par les logiciels de recrutement"
            busy={busy === "cv"} disabled={!!busy} label="Télécharger le CV" onClick={() => run("cv")} />
          <DocCard icon={<BookOpen size={22} />} title="Portfolio PDF" meta={`Couverture, profil et ${ownAlbums.length} projets · ${works} visuels`}
            busy={busy === "pdf"} disabled={!!busy} label={busy === "pdf" ? `Préparation ${progress}%` : "Télécharger le portfolio"} onClick={() => run("pdf")} progress={busy === "pdf" ? progress : undefined} />
        </div>
        <div role="status" aria-live="polite" style={{ minHeight: 20, marginTop: 12, fontSize: 13.5, color: "var(--ds-danger-on-dark)" }}>{error}</div>
      </section>

      <section style={{ ...card, padding: 20 }}>
        <div style={{ fontWeight: 800, fontSize: 14.5, marginBottom: 6 }}>Modifier le contenu</div>
        <p style={{ ...muted, margin: 0 }}>Le texte du profil, les expériences et les compétences se trouvent dans <code style={code}>src/data/profile.ts</code>. Les projets viennent de vos albums du portfolio (hors logos fournis par les clients). Une seule modification met à jour la page, le CV et le PDF.</p>
      </section>
    </div>
  )
}

function DocCard({ icon, title, meta, label, onClick, busy, disabled, progress }: {
  icon: React.ReactNode; title: string; meta: string; label: string; onClick: () => void; busy: boolean; disabled: boolean; progress?: number
}) {
  return (
    <div style={{ border: "1px solid var(--ds-border)", borderRadius: "var(--r-lg)", padding: 20, background: "var(--ds-bg-sec)", display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
        <span style={{ width: 46, height: 46, flexShrink: 0, borderRadius: "var(--r-md)", background: "var(--ds-accent-a12)", color: "var(--ds-accent)", display: "grid", placeItems: "center" }}>{icon}</span>
        <div><div style={{ fontWeight: 800, fontSize: 17, fontFamily: "var(--font-space), sans-serif" }}>{title}</div><div style={{ ...muted, fontSize: 13.5, marginTop: 3 }}>{meta}</div></div>
      </div>
      {progress !== undefined && (
        <div style={{ height: 6, borderRadius: 4, background: "var(--ds-border)", overflow: "hidden" }}><div style={{ width: `${progress}%`, height: "100%", background: "var(--ds-accent)", transition: "width .2s" }} /></div>
      )}
      <button style={{ ...btnPrimary, justifyContent: "center", minHeight: 46, opacity: disabled && !busy ? 0.55 : 1 }} disabled={disabled} onClick={onClick}>
        {busy ? <Loader2 size={16} style={{ animation: "spin 0.8s linear infinite" }} /> : <Download size={16} />}{label}
      </button>
    </div>
  )
}

const eyebrow: React.CSSProperties = { fontSize: 11.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--ds-accent)", marginBottom: 6 }
const h2: React.CSSProperties = { margin: 0, fontSize: 20, fontWeight: 800, fontFamily: "var(--font-space), sans-serif" }
const muted: React.CSSProperties = { color: "var(--ds-text-muted)", fontSize: 14.5, lineHeight: 1.55, margin: "8px 0 0" }
const code: React.CSSProperties = { fontFamily: "var(--font-space), monospace", fontSize: 13, background: "var(--ds-bg-sec)", border: "1px solid var(--ds-border)", borderRadius: 6, padding: "1px 6px" }
