// Standalone recruiter-facing portfolio page (/designer): no site header/footer,
// bilingual FR/EN, one-click CV and portfolio PDF downloads, shareable link.
import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router"
import {
  Download, Mail, MapPin, MessageCircle, AtSign, ArrowUpRight, X, ChevronLeft, ChevronRight,
  Link2, Check, Loader2, FileText, BookOpen, Globe, Briefcase, GraduationCap, Languages,
} from "lucide-react"
import { PROFILE, EXPERIENCE_PERIOD, ownAlbums, PORTFOLIO_PATH, type PLang } from "../data/profile"
import { workPoster, type Album } from "../data/portfolio"
import { downloadCvPdf, downloadPortfolioPdf } from "../lib/profilePdf"
import { applyPageMeta } from "../lib/seo"
import founderPhoto from "../imports/their_is_your_receipt__4_.webp"
import logoDark from "../imports/logo_pour_fond_noir.webp"

const UI: Record<PLang, Record<string, string>> = {
  fr: { work: "Réalisations", about: "Profil", path: "Parcours", contact: "Contact", cv: "Télécharger le CV", pdf: "Portfolio PDF", hire: "Me contacter", seeWork: "Voir mes projets", selected: "Projets choisis", selectedSub: "Chaque projet ouvre une galerie. Cliquez pour voir les détails.", skills: "Compétences", tools: "Outils", langs: "Langues", exp: "Expérience", edu: "Formation", share: "Copier le lien", copied: "Lien copié", projects: "visuels", ctaTitle: "Parlons de votre prochaine équipe ou de votre prochain projet.", ctaSub: "Réponse rapide par e-mail ou WhatsApp.", rights: "Tous droits réservés.", prep: "Préparation", close: "Fermer", prev: "Précédent", next: "Suivant", agency: "Voir l'agence INOV", all: "Tout" },
  en: { work: "Work", about: "Profile", path: "Journey", contact: "Contact", cv: "Download CV", pdf: "Portfolio PDF", hire: "Get in touch", seeWork: "See my work", selected: "Selected projects", selectedSub: "Each project opens a gallery. Click to see the details.", skills: "Skills", tools: "Tools", langs: "Languages", exp: "Experience", edu: "Education", share: "Copy link", copied: "Link copied", projects: "visuals", ctaTitle: "Let's talk about your next hire or your next project.", ctaSub: "Quick reply by e-mail or WhatsApp.", rights: "All rights reserved.", prep: "Preparing", close: "Close", prev: "Previous", next: "Next", agency: "Visit INOV agency", all: "All" },
}

const CSS = `
.dz { --bg:#0e0e11; --bg2:#16161b; --line:rgba(255,255,255,.1); --tx:#f4f4f6; --mu:#a5a5b1; --ac:#f7601b;
  background:var(--bg); color:var(--tx); min-height:100vh; font-family:var(--font-outfit),sans-serif; overflow-x:hidden; }
.dz * { box-sizing:border-box; }
.dz h1,.dz h2,.dz h3 { font-family:var(--font-space),sans-serif; margin:0; letter-spacing:-.02em; }
.dz a { color:inherit; text-decoration:none; }
.dz :focus-visible { outline:2px solid var(--ac); outline-offset:3px; border-radius:6px; }
.dz-wrap { max-width:1180px; margin:0 auto; padding:0 24px; }
.dz-btn { display:inline-flex; align-items:center; gap:9px; border-radius:100px; padding:12px 20px; font:700 14.5px/1 inherit; font-family:inherit; cursor:pointer; border:1px solid var(--line); background:transparent; color:var(--tx); transition:transform .15s, background .15s, border-color .15s; min-height:44px; }
.dz-btn:hover { background:rgba(255,255,255,.07); border-color:rgba(255,255,255,.28); }
.dz-btn:active { transform:scale(.97); }
.dz-btn.pri { background:var(--ac); border-color:var(--ac); color:#fff; }
.dz-btn.pri:hover { background:#ff7233; }
.dz-btn[disabled] { opacity:.7; cursor:progress; }
.dz-nav { position:sticky; top:0; z-index:30; backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); background:rgba(14,14,17,.78); border-bottom:1px solid var(--line); }
.dz-nav-in { display:flex; align-items:center; justify-content:space-between; gap:12px; height:64px; }
.dz-links { display:flex; gap:26px; font-weight:600; font-size:14.5px; color:var(--mu); }
.dz-links a:hover { color:var(--tx); }
.dz-seg { display:inline-flex; border:1px solid var(--line); border-radius:100px; padding:3px; }
.dz-seg button { border:none; background:transparent; color:var(--mu); font:700 12.5px inherit; font-family:inherit; padding:7px 12px; border-radius:100px; cursor:pointer; min-height:32px; }
.dz-seg button[aria-pressed=true] { background:var(--tx); color:#0e0e11; }
.dz-hero { position:relative; padding:84px 0 64px; }
.dz-hero::before { content:""; position:absolute; inset:-20% -10% auto auto; width:640px; height:640px; background:radial-gradient(closest-side, rgba(247,96,27,.28), transparent); pointer-events:none; }
.dz-hero-grid { display:grid; grid-template-columns:1.25fr .75fr; gap:56px; align-items:center; position:relative; }
.dz-chip { display:inline-flex; align-items:center; gap:8px; border:1px solid var(--line); border-radius:100px; padding:7px 14px; font-size:13px; font-weight:600; color:var(--mu); }
.dz-dot { width:8px; height:8px; border-radius:50%; background:#4ade80; box-shadow:0 0 0 4px rgba(74,222,128,.18); }
.dz-h1 { font-size:clamp(40px,6.4vw,76px); line-height:1.02; font-weight:800; margin:22px 0 14px; }
.dz-h1 em { font-style:normal; color:var(--ac); }
.dz-photo { position:relative; aspect-ratio:4/5; border-radius:28px; overflow:hidden; border:1px solid var(--line); }
.dz-photo img { width:100%; height:100%; object-fit:cover; display:block; }
.dz-photo::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg,transparent 55%,rgba(14,14,17,.6)); }
.dz-stats { display:grid; grid-template-columns:repeat(4,1fr); border:1px solid var(--line); border-radius:20px; background:var(--bg2); }
.dz-stat { padding:24px; border-inline-end:1px solid var(--line); }
.dz-stat:last-child { border-inline-end:none; }
.dz-stat b { display:block; font:800 36px/1 var(--font-space),sans-serif; color:var(--ac); }
.dz-stat span { display:block; margin-top:8px; font-size:13.5px; color:var(--mu); }
.dz-sec { padding:84px 0 0; }
.dz-eyebrow { font:800 12px/1 inherit; letter-spacing:.14em; text-transform:uppercase; color:var(--ac); margin-bottom:12px; }
.dz-h2 { font-size:clamp(28px,4vw,44px); font-weight:800; }
.dz-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(270px,1fr)); gap:18px; margin-top:32px; }
.dz-card { position:relative; display:block; text-align:start; width:100%; padding:0; cursor:pointer; border:1px solid var(--line); border-radius:20px; overflow:hidden; background:var(--bg2); color:inherit; font-family:inherit; transition:transform .2s, border-color .2s; }
.dz-card:hover { transform:translateY(-4px); border-color:rgba(255,255,255,.3); }
.dz-card .im { aspect-ratio:4/3; background:#1d1d23; overflow:hidden; }
.dz-card .im img { width:100%; height:100%; object-fit:cover; display:block; transition:transform .5s; }
.dz-card:hover .im img { transform:scale(1.05); }
.dz-card .tx { padding:16px 18px 18px; }
.dz-card h3 { font-size:18px; font-weight:700; }
.dz-card p { margin:5px 0 0; color:var(--mu); font-size:13.5px; }
.dz-card .ct { position:absolute; top:12px; inset-inline-end:12px; background:rgba(14,14,17,.8); backdrop-filter:blur(8px); border:1px solid var(--line); border-radius:100px; padding:5px 11px; font-size:12px; font-weight:700; }
.dz-two { display:grid; grid-template-columns:1fr 1fr; gap:28px; }
.dz-box { border:1px solid var(--line); background:var(--bg2); border-radius:20px; padding:28px; }
.dz-tags { display:flex; flex-wrap:wrap; gap:9px; margin-top:16px; }
.dz-tags span { border:1px solid var(--line); border-radius:100px; padding:8px 14px; font-size:14px; font-weight:600; }
.dz-tl { position:relative; margin-top:20px; padding-inline-start:26px; border-inline-start:2px solid var(--line); display:flex; flex-direction:column; gap:26px; }
.dz-tl > div { position:relative; }
.dz-tl > div::before { content:""; position:absolute; inset-inline-start:-33px; top:6px; width:12px; height:12px; border-radius:50%; background:var(--ac); box-shadow:0 0 0 4px var(--bg2); }
.dz-tl ul { margin:10px 0 0; padding-inline-start:18px; color:var(--mu); font-size:14.5px; line-height:1.6; }
.dz-cta { margin-top:84px; padding:56px 40px; border-radius:28px; background:linear-gradient(135deg,#f7601b,#c23a0a); text-align:center; }
.dz-cta h2 { font-size:clamp(26px,3.6vw,40px); font-weight:800; max-width:720px; margin:0 auto; }
.dz-foot { padding:40px 0 48px; color:var(--mu); font-size:13.5px; display:flex; justify-content:space-between; gap:16px; flex-wrap:wrap; align-items:center; }
.dz-modal { position:fixed; inset:0; z-index:80; background:rgba(5,5,7,.88); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; padding:20px; }
.dz-modal-in { width:min(1000px,100%); max-height:92vh; overflow:auto; background:var(--bg2); border:1px solid var(--line); border-radius:24px; }
.dz-fade { animation:dzFade .6s ease both; }
@keyframes dzFade { from { opacity:0; transform:translateY(14px) } to { opacity:1; transform:none } }
@media (prefers-reduced-motion:reduce) { .dz-fade, .dz-card, .dz-card img { animation:none !important; transition:none !important; } }
@media (max-width:860px) {
  .dz-links { display:none; }
  .dz-hero { padding:40px 0 40px; }
  .dz-hero-grid, .dz-two { grid-template-columns:1fr; gap:28px; }
  .dz-photo { max-width:340px; aspect-ratio:1; order:-1; }
  .dz-stats { grid-template-columns:1fr 1fr; }
  .dz-stat:nth-child(2) { border-inline-end:none; }
  .dz-stat:nth-child(-n+2) { border-bottom:1px solid var(--line); }
  .dz-sec { padding-top:60px; }
  .dz-cta { padding:40px 22px; }
  .dz-nav .hide-sm { display:none; }
}
`

export default function Designer() {
  const [lang, setLang] = useState<PLang>(() => {
    try {
      const s = localStorage.getItem("dz-lang")
      if (s === "fr" || s === "en") return s
    } catch { /* ignore */ }
    return typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en"
  })
  const [busy, setBusy] = useState<"cv" | "pdf" | null>(null)
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState<Album | null>(null)
  const [idx, setIdx] = useState(0)
  const u = UI[lang]
  const P = PROFILE

  useEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.lang = lang
    applyPageMeta({
      title: `${P.name}, ${P.role[lang]}`,
      description: P.tagline[lang],
      url: `${window.location.origin}${PORTFOLIO_PATH}`,
      type: "website",
    })
    try { localStorage.setItem("dz-lang", lang) } catch { /* ignore */ }
  }, [lang, P])

  // Lightbox: Esc closes, arrows navigate, body scroll locked.
  const works = useMemo(() => (open ? open.works.filter((w) => workPoster(w)) : []), [open])
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null)
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % works.length)
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + works.length) % works.length)
    }
    window.addEventListener("keydown", onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey) }
  }, [open, works.length])

  async function run(kind: "cv" | "pdf") {
    if (busy) return
    setBusy(kind); setProgress(0)
    try {
      if (kind === "cv") await downloadCvPdf(lang)
      else await downloadPortfolioPdf(lang, (d, t) => setProgress(Math.round((d / t) * 100)))
    } catch (e) { console.error(e) } finally { setBusy(null) }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${PORTFOLIO_PATH}`)
      setCopied(true); setTimeout(() => setCopied(false), 1800)
    } catch { /* ignore */ }
  }

  const dlBtns = (cls = "") => (
    <>
      <button className={`dz-btn ${cls}`} disabled={busy === "cv"} onClick={() => run("cv")}>
        {busy === "cv" ? <Loader2 size={17} style={{ animation: "spin .8s linear infinite" }} /> : <FileText size={17} />}{u.cv}
      </button>
      <button className="dz-btn" disabled={busy === "pdf"} onClick={() => run("pdf")}>
        {busy === "pdf" ? <Loader2 size={17} style={{ animation: "spin .8s linear infinite" }} /> : <BookOpen size={17} />}
        {busy === "pdf" ? `${u.prep} ${progress}%` : u.pdf}
      </button>
    </>
  )

  const cur = works[idx]

  return (
    <div className="dz">
      <style>{CSS}</style>
      <header className="dz-nav">
        <div className="dz-wrap dz-nav-in">
          <a href="#top" aria-label={P.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src={logoDark} alt="INOV" style={{ height: 26 }} />
          </a>
          <nav className="dz-links" aria-label="Sections">
            <a href="#work">{u.work}</a><a href="#about">{u.about}</a><a href="#path">{u.path}</a><a href="#contact">{u.contact}</a>
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="dz-seg" role="group" aria-label="Langue">
              {(["fr", "en"] as PLang[]).map((l) => (
                <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
              ))}
            </div>
            <button className="dz-btn pri hide-sm" disabled={busy === "cv"} onClick={() => run("cv")}><Download size={16} />CV</button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="dz-hero">
          <div className="dz-wrap dz-hero-grid">
            <div className="dz-fade">
              <span className="dz-chip"><i className="dz-dot" />{P.availability[lang]}</span>
              <h1 className="dz-h1">{P.name.split(" ")[0]} <em>{P.name.split(" ").slice(1).join(" ")}</em></h1>
              <p style={{ font: "700 clamp(18px,2.4vw,24px)/1.3 var(--font-space),sans-serif", margin: 0 }}>{P.role[lang]}</p>
              <p style={{ color: "var(--mu)", fontSize: 18, lineHeight: 1.6, maxWidth: 560, margin: "16px 0 28px" }}>{P.tagline[lang]}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <a className="dz-btn pri" href="#work">{u.seeWork}<ArrowUpRight size={17} /></a>
                {dlBtns()}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 26, color: "var(--mu)", fontSize: 14 }}>
                <span style={{ display: "inline-flex", gap: 7, alignItems: "center" }}><MapPin size={15} />{P.location}</span>
                <button onClick={copyLink} style={{ display: "inline-flex", gap: 7, alignItems: "center", background: "none", border: "none", color: "inherit", cursor: "pointer", font: "inherit", padding: 0 }}>
                  {copied ? <Check size={15} color="#4ade80" /> : <Link2 size={15} />}{copied ? u.copied : u.share}
                </button>
              </div>
            </div>
            <div className="dz-photo dz-fade" style={{ animationDelay: ".12s" }}>
              <img src={founderPhoto} alt={P.name} fetchPriority="high" />
            </div>
          </div>
        </section>

        <div className="dz-wrap">
          <div className="dz-stats">
            {P.stats.map((s) => (
              <div className="dz-stat" key={s.value}><b>{s.value}</b><span>{s.label[lang]}</span></div>
            ))}
          </div>
        </div>

        <section id="work" className="dz-sec">
          <div className="dz-wrap">
            <div className="dz-eyebrow">{u.work}</div>
            <h2 className="dz-h2">{u.selected}</h2>
            <p style={{ color: "var(--mu)", margin: "10px 0 0", fontSize: 16 }}>{u.selectedSub}</p>
            <div className="dz-grid">
              {ownAlbums.map((a) => {
                const ws = a.works.filter((w) => workPoster(w))
                return (
                  <button key={a.id} className="dz-card" onClick={() => { setOpen(a); setIdx(0) }} aria-label={`${a.client}, ${ws.length} ${u.projects}`}>
                    <div className="im"><img src={workPoster(ws[0])} alt="" loading="lazy" /></div>
                    <span className="ct">{ws.length} {u.projects}</span>
                    <div className="tx"><h3>{a.client}</h3><p>{a.tagline}</p></div>
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        <section id="about" className="dz-sec">
          <div className="dz-wrap">
            <div className="dz-eyebrow">{u.about}</div>
            <h2 className="dz-h2" style={{ maxWidth: 820 }}>{P.summary[lang]}</h2>
            <div className="dz-two" style={{ marginTop: 36 }}>
              <div className="dz-box">
                <h3 style={{ fontSize: 20 }}>{u.skills}</h3>
                <div className="dz-tags">{P.skills[lang].map((s) => <span key={s}>{s}</span>)}</div>
                <h3 style={{ fontSize: 20, marginTop: 28 }}>{u.tools}</h3>
                <div className="dz-tags">{P.tools.map((s) => <span key={s}>{s}</span>)}</div>
              </div>
              <div className="dz-box">
                <h3 style={{ fontSize: 20, display: "flex", gap: 10, alignItems: "center" }}><Languages size={20} color="#f7601b" />{u.langs}</h3>
                <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                  {P.languages.map((l) => (
                    <div key={l.name.fr} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--line)", paddingBottom: 12 }}>
                      <b>{l.name[lang]}</b><span style={{ color: "var(--mu)" }}>{l.level[lang]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="path" className="dz-sec">
          <div className="dz-wrap dz-two">
            <div className="dz-box">
              <h3 style={{ fontSize: 22, display: "flex", gap: 10, alignItems: "center" }}><Briefcase size={21} color="#f7601b" />{u.exp}</h3>
              <div className="dz-tl">
                {P.experience.map((e) => (
                  <div key={e.org}>
                    <b style={{ fontSize: 17 }}>{e.role[lang]}</b>
                    <div style={{ color: "#f7601b", fontWeight: 600, fontSize: 14, marginTop: 3 }}>{e.org} | {EXPERIENCE_PERIOD[lang]}</div>
                    <ul>{e.points[lang].map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="dz-box">
              <h3 style={{ fontSize: 22, display: "flex", gap: 10, alignItems: "center" }}><GraduationCap size={21} color="#f7601b" />{u.edu}</h3>
              <div className="dz-tl">
                {P.education.map((e) => (
                  <div key={e.title.fr}>
                    <b style={{ fontSize: 17 }}>{e.title[lang]}</b>
                    <div style={{ color: "#f7601b", fontWeight: 600, fontSize: 14, marginTop: 3 }}>{[e.org, e.period].filter(Boolean).join(" | ")}</div>
                    <p style={{ color: "var(--mu)", fontSize: 14.5, margin: "8px 0 0", lineHeight: 1.6 }}>{e.detail[lang]}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="dz-wrap">
          <div className="dz-cta">
            <h2>{u.ctaTitle}</h2>
            <p style={{ margin: "12px 0 26px", opacity: 0.9, fontSize: 17 }}>{u.ctaSub}</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <a className="dz-btn" style={{ background: "#fff", color: "#111", borderColor: "#fff" }} href={`mailto:${P.email}`}><Mail size={17} />{P.email}</a>
              <a className="dz-btn" style={{ borderColor: "rgba(255,255,255,.6)" }} href={P.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} />WhatsApp</a>
              <a className="dz-btn" style={{ borderColor: "rgba(255,255,255,.6)" }} href={P.instagram} target="_blank" rel="noreferrer"><AtSign size={17} />Instagram</a>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}>{dlBtns()}</div>
          </div>
        </section>
      </main>

      <footer className="dz-wrap dz-foot">
        <span>&copy; {new Date().getFullYear()} {P.name}. {u.rights}</span>
        <Link to="/" style={{ display: "inline-flex", gap: 7, alignItems: "center" }}><Globe size={15} />{u.agency}</Link>
      </footer>

      {open && cur && (
        <div className="dz-modal" role="dialog" aria-modal="true" aria-label={open.client} onClick={() => setOpen(null)}>
          <div className="dz-modal-in" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", borderBottom: "1px solid var(--line)" }}>
              <div>
                <h3 style={{ fontSize: 20 }}>{open.client}</h3>
                <div style={{ color: "var(--mu)", fontSize: 13.5, marginTop: 3 }}>{open.tagline} | {open.serviceLabels.join(", ")}</div>
              </div>
              <button className="dz-btn" onClick={() => setOpen(null)} aria-label={u.close} style={{ padding: 0, width: 44, justifyContent: "center" }}><X size={18} /></button>
            </div>
            <div style={{ position: "relative", background: "#0b0b0e", display: "grid", placeItems: "center", minHeight: 280 }}>
              <img src={workPoster(cur)} alt={cur.title} style={{ maxWidth: "100%", maxHeight: "60vh", objectFit: "contain", display: "block" }} />
              {works.length > 1 && (
                <>
                  <button className="dz-btn" aria-label={u.prev} onClick={() => setIdx((i) => (i - 1 + works.length) % works.length)} style={{ position: "absolute", insetInlineStart: 12, padding: 0, width: 44, justifyContent: "center", background: "rgba(14,14,17,.7)" }}><ChevronLeft size={20} /></button>
                  <button className="dz-btn" aria-label={u.next} onClick={() => setIdx((i) => (i + 1) % works.length)} style={{ position: "absolute", insetInlineEnd: 12, padding: 0, width: 44, justifyContent: "center", background: "rgba(14,14,17,.7)" }}><ChevronRight size={20} /></button>
                </>
              )}
            </div>
            <div style={{ padding: "18px 22px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <b style={{ fontSize: 17 }}>{cur.title}</b>
                <span style={{ color: "#f7601b", fontWeight: 700, fontSize: 13.5 }}>{cur.category} | {idx + 1}/{works.length}</span>
              </div>
              <p style={{ color: "var(--mu)", lineHeight: 1.6, margin: "8px 0 0", fontSize: 15 }}>{cur.desc}</p>
              {open.originNote && <p style={{ color: "var(--mu)", fontSize: 13.5, margin: "12px 0 0", fontStyle: "italic" }}>{open.originNote}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
