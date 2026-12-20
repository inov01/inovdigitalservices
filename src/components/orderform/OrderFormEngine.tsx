import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Link } from "react-router"
import { ArrowLeft, ArrowRight, CircleHelp, Lightbulb, Paperclip, Plus, Send, X } from "lucide-react"
import { useSettings } from "../../context/AppSettings"
import { api, type BriefAttachment } from "../../lib/api"
import { supabase } from "../../lib/supabaseClient"
import { track } from "../../lib/analytics"
import type { PricingService } from "../../data/services"
import { conversationReply, serviceGuide } from "../../data/orderForms/conversation"
import type { Answer, Answers, Question, Suggestion } from "../../data/orderForms/types"
import {
  ADVICE_ID, MAX_FILES, MAX_FILE_BYTES, MAX_LINKS, buildSteps, essentialCount, groupById, groupSelection, isHttps, summarize,
  suggestionsFor, validate, ADVICE_LABEL,
} from "../../lib/orderForm"
import { useContentImage } from "../SiteContentProvider"
import StyleArt from "./StyleArt"
import { LoadingLogo } from "../Loader"

const ALLOWED = /\.(png|jpe?g|webp|gif|svg|pdf|docx?|xlsx?|pptx?|txt|zip|ai|psd|eps|mp4|mov|mp3|wav)$/i
const font: CSSProperties = { fontFamily: "'Outfit', sans-serif" }
const inputStyle: CSSProperties = { ...font, width: "100%", padding: "13px 14px", borderRadius: 12, border: "1px solid var(--ds-border)", background: "var(--ds-bg)", fontSize: 16, color: "var(--ds-text)" }
const asList = (a: Answer | undefined): string[] => (Array.isArray(a) ? a : a ? [a] : [])
const humanSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} Ko` : `${(b / 1024 / 1024).toFixed(1)} Mo`)

export default function OrderFormEngine({ service, param, quickAvailable }: { service: PricingService; param: string; quickAvailable: boolean }) {
  const { lang } = useSettings()
  const draftKey = `inov-order-draft:${service.id}`
  const [answers, setAnswers] = useState<Answers>({})
  const [index, setIndex] = useState(0)
  const [previousAnswer, setPreviousAnswer] = useState<{ from: string; to: string } | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState("")
  const [helpOpen, setHelpOpen] = useState(false)
  const [ideasOpen, setIdeasOpen] = useState(false)
  const [linkDraft, setLinkDraft] = useState("")
  const [restored, setRestored] = useState(false)
  const [busy, setBusy] = useState<"" | "uploading" | "sending">("")
  const sendingLabel = busy === "uploading" ? "Envoi des fichiers…" : "Envoi en cours…"
  const [done, setDone] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const loaded = useRef(false)

  const steps = useMemo(() => buildSteps(service, answers), [service, answers])
  const at = Math.min(index, steps.length - 1)
  const q = steps[at]
  const guide = serviceGuide(service.id)
  const askedAdvice = !!previousAnswer && asList(answers[previousAnswer.from]).includes(ADVICE_ID)
  const reply = previousAnswer?.to === q.id
    ? askedAdvice ? "Pas de souci : on vous proposera une direction adaptée à votre projet, et vous pourrez la corriger ensuite." : conversationReply(previousAnswer.from, answers[previousAnswer.from])
    : undefined
  const essentials = essentialCount(steps)
  const refineAt = steps.findIndex((s) => s.type === "refine")
  const recapAt = steps.length - 1
  const optionalPhase = refineAt >= 0 && at >= refineAt
  const canAdvise = !q.noAdvice && ["single", "multi", "cards", "colors", "text", "textarea"].includes(q.type)

  // Resume a saved draft (answers and position; files cannot be stored).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? "null")
      if (saved?.answers && typeof saved.answers === "object") {
        const restoredSteps = buildSteps(service, saved.answers)
        const savedStep = restoredSteps.findIndex((step) => step.id === saved.stepId)
        const firstMissing = restoredSteps.findIndex((step) => validate(step, saved.answers))
        setAnswers(saved.answers)
        setIndex(savedStep >= 0 ? savedStep : firstMissing >= 0 ? firstMissing : restoredSteps.length - 1)
        setRestored(true)
      }
    } catch { /* ignore a corrupt draft */ }
    loaded.current = true
  }, [draftKey, service])

  useEffect(() => {
    if (!loaded.current || done) return
    const timer = setTimeout(() => {
      try { localStorage.setItem(draftKey, JSON.stringify({ answers, stepId: q.id })) } catch { /* storage full or blocked */ }
    }, 400)
    return () => clearTimeout(timer)
  }, [answers, q.id, draftKey, done])

  useEffect(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); setError(""); setHelpOpen(false); setIdeasOpen(false); setLinkDraft("") }, [q.id])
  useEffect(() => { if (done) heading.current?.focus({ preventScroll: true }) }, [done])

  const set = (id: string, v: Answer) => setAnswers((p) => ({ ...p, [id]: v }))
  function toggle(id: string, value: string, max?: number) {
    setAnswers((p) => {
      const cur = asList(p[id]).filter((v) => v !== ADVICE_ID)
      if (max === 1) return { ...p, [id]: [value] }
      if (cur.includes(value)) return { ...p, [id]: cur.filter((v) => v !== value) }
      if (max && cur.length >= max) return p
      return { ...p, [id]: [...cur, value] }
    })
  }
  const askAdvice = () => set(q.id, q.type === "text" || q.type === "textarea" ? ADVICE_LABEL : [ADVICE_ID])
  const applySuggestion = (s: Suggestion) => { set(q.id, s.value); setIdeasOpen(false) }

  function next() {
    const problem = validate(q, answers)
    if (problem) { setError(problem); return }
    setPreviousAnswer({ from: q.id, to: steps[at + 1].id })
    setIndex(at + 1)
  }

  function addFiles(list: FileList | null) {
    if (!list) return
    const added: File[] = []
    for (const file of Array.from(list)) {
      if (files.length + added.length >= MAX_FILES) { setError(`${MAX_FILES} fichiers maximum.`); break }
      if (file.size > MAX_FILE_BYTES) { setError(`« ${file.name} » dépasse 20 Mo : envoyez-le plutôt par un lien.`); continue }
      if (!ALLOWED.test(file.name)) { setError(`« ${file.name} » : ce format n'est pas accepté.`); continue }
      added.push(file)
    }
    if (added.length) { setFiles((p) => [...p, ...added]); setError("") }
    if (fileInput.current) fileInput.current.value = ""
  }

  function addLink() {
    const url = linkDraft.trim()
    if (!url) return
    if (!isHttps(url)) { setError("Le lien doit commencer par https://."); return }
    const cur = asList(answers.references)
    if (cur.length >= MAX_LINKS) { setError(`${MAX_LINKS} liens maximum.`); return }
    if (!cur.includes(url)) set("references", [...cur, url])
    setLinkDraft(""); setError("")
  }

  async function submit() {
    if (busy) return
    const incomplete = steps.findIndex((step) => validate(step, answers))
    if (incomplete >= 0) { setIndex(incomplete); return }
    if (String(answers["contact.website"] ?? "")) { setDone(true); return } // honeypot: bots fill hidden fields
    setError("")
    try {
      const attachments: BriefAttachment[] = []
      if (files.length) {
        setBusy("uploading")
        for (const file of files) {
          const { path, token, bucket } = await api.briefUploadUrl({ filename: file.name, contentType: file.type || "application/octet-stream", size: file.size })
          const { error: upErr } = await supabase.storage.from(bucket).uploadToSignedUrl(path, token, file)
          if (upErr) throw new Error("file")
          attachments.push({ path, name: file.name, size: file.size, type: file.type })
        }
      }
      setBusy("sending")
      const lines = summarize(service, answers).map((r) => `${r.title} : ${r.value}`)
      const city = String(answers["contact.city"] ?? "").trim()
      if (city) lines.unshift(`Ville ou pays : ${city}`)
      const result = await api.submitLead({
        source: `brief:${param}`,
        name: String(answers["contact.name"]).trim(),
        email: String(answers["contact.email"]).trim(),
        phone: String(answers["contact.whatsapp"] ?? "").trim(),
        lang,
        message: lines.join("\n"),
        meta: { brief: { service: param, serviceName: service.name, serviceId: service.id, engine: "v2", answers }, attachments, driveLinks: asList(answers.references) },
      })
      if (!result?.ok) throw new Error("lead")
      track("brief_submit", { service: param, files: attachments.length, engine: "v2" })
      try { localStorage.removeItem(draftKey) } catch { /* ignore */ }
      setDone(true)
      window.scrollTo({ top: 0 })
    } catch (e) {
      setError(e instanceof Error && e.message === "file" ? "Un fichier n'a pas pu être envoyé. Réessayez ou utilisez un lien." : "L'envoi n'a pas abouti. Vos réponses sont conservées : réessayez.")
    } finally { setBusy("") }
  }

  if (done) {
    return (
      <Shell>
        <div style={{ textAlign: "center", padding: "40px 8px" }}>
          <BriefArtwork scene="sent" />
          <h1 ref={heading} tabIndex={-1} style={{ ...font, fontWeight: 800, fontSize: 28, margin: "16px 0 10px", color: "var(--ds-text)" }}>Votre demande est envoyée</h1>
          <p style={{ ...font, color: "var(--ds-text-sec)", lineHeight: 1.6 }}>L’équipe INOV va lire vos réponses et vous recontacter pour discuter des livrables et du délai. Aucun paiement n’a été effectué.</p>
          <Link to="/" className="btn-orange" style={{ display: "inline-flex", marginTop: 24 }}>Retour au site</Link>
        </div>
      </Shell>
    )
  }

  const progress = optionalPhase ? 100 : Math.round((Math.max(0, at) / Math.max(1, essentials)) * 100)
  const stepLabel = q.type === "intro" ? "" : optionalPhase ? (q.type === "recap" ? "Dernière vérification" : "Pour affiner, facultatif") : `Question ${at} sur ${essentials}`
  const ideas = suggestionsFor(q, answers)
  const isRecap = q.type === "recap"

  return (
    <Shell>
      <style>{`@keyframes of-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}.of-step{animation:of-in .28s ease both}@media (prefers-reduced-motion:reduce){.of-step{animation:none}}`}</style>
      <div style={{ marginBottom: 18 }}>
        <Link to="/" style={{ ...font, display: "inline-flex", alignItems: "center", gap: 6, color: "var(--ds-text-sec)", textDecoration: "none", fontSize: 14, fontWeight: 600 }}><ArrowLeft size={15} aria-hidden="true" /> Retour au site</Link>
        <h1 style={{ ...font, fontWeight: 800, fontSize: "clamp(22px,5vw,30px)", margin: "10px 0 4px", color: "var(--ds-text)" }}>{service.name}</h1>
        {quickAvailable && <Link to="?format=rapide" className="mb-3 inline-block text-sm font-bold text-[var(--ds-accent-text)] underline">Passer à la demande rapide</Link>}
        <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={stepLabel || "Début du parcours"} style={{ height: 6, borderRadius: 6, background: "var(--ds-border)", overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: "var(--ds-accent)", transition: "width .3s ease" }} />
        </div>
        <p style={{ ...font, fontSize: 13, color: "var(--ds-text-sec)", margin: "6px 0 0" }}>{stepLabel}{stepLabel && restored && at > 0 ? " · " : ""}{restored && at > 0 ? " · brouillon repris" : ""}</p>
      </div>

      <div key={q.id} className="of-step card" style={{ padding: "clamp(18px,4vw,30px)", display: "grid", gap: 16 }}>
        {reply && <div id="of-reply" className="rounded-xl border border-[var(--ds-border)] bg-[var(--ds-accent-a08)] px-4 py-3 text-sm">
          <span className="font-bold text-[var(--ds-accent-text)]">Le conseil INOV</span>
          <p className="mt-1 text-[var(--ds-text-sec)]">{reply}</p>
        </div>}
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start", justifyContent: "space-between" }}>
          <h2 ref={heading} tabIndex={-1} aria-describedby={reply ? "of-reply" : undefined} style={{ ...font, fontWeight: 800, fontSize: "clamp(19px,4.6vw,24px)", lineHeight: 1.25, margin: 0, color: "var(--ds-text)", outline: "none" }}>
            {q.title}{q.required && <span aria-label="obligatoire" style={{ color: "var(--ds-accent-text)" }}> *</span>}
          </h2>
          {q.help && (
            <button type="button" aria-expanded={helpOpen} aria-label="Afficher l'aide détaillée" onClick={() => setHelpOpen(!helpOpen)} style={{ ...iconBtn }}><CircleHelp size={20} aria-hidden="true" /></button>
          )}
        </div>
        {q.why && (
          <p style={{ ...font, margin: 0, fontSize: 14, lineHeight: 1.55, color: "var(--ds-text-sec)" }}>
            <strong style={{ color: "var(--ds-text)" }}>Pourquoi on vous demande ça :</strong> {q.why}
            {q.example && <> <em>Exemple : {q.example}</em></>}
          </p>
        )}
        {helpOpen && q.help && <p role="note" style={{ ...font, margin: 0, padding: 12, borderRadius: 12, background: "var(--ds-bg-sec)", fontSize: 14, lineHeight: 1.55, color: "var(--ds-text)" }}>{q.help}</p>}

        {q.type === "intro" && (
          <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_9rem]">
            <BriefArtwork scene="welcome" />
            <div className="grid gap-3 text-[var(--ds-text-sec)] sm:col-start-1 sm:row-start-1">
              <p>{guide.value}</p>
              <p><strong className="text-[var(--ds-text)]">Comment on travaille :</strong> {guide.delivery}</p>
              <p className="text-sm">Pas besoin de connaître les termes du design. Il y a {essentials} questions essentielles (votre contact compris), soit environ 2 minutes, puis un temps facultatif pour affiner. À chaque question, « Je ne sais pas » est une réponse acceptée.</p>
            </div>
          </div>
        )}

        {q.type === "refine" && (
          <div className="grid gap-3 text-[var(--ds-text-sec)]">
            <p>Merci, on a déjà de quoi comprendre votre projet. Vous pouvez l’envoyer maintenant et on en discutera ensemble.</p>
            <p className="text-sm">Si vous avez 2 minutes de plus, les questions suivantes sont facultatives : style, références, fichiers. Elles nous aident à viser juste dès la première proposition.</p>
          </div>
        )}

        {q.type === "contact" && (
          <div style={{ display: "grid", gap: 12 }}>
            <ol className="m-0 grid gap-1 rounded-xl border border-[var(--ds-border)] p-4 pl-8 text-sm text-[var(--ds-text-sec)]">
              <li>L’équipe INOV lit votre demande.</li>
              <li>On vous écrit pour préciser les livrables et le délai.</li>
              <li>Vous décidez ensuite : aucun paiement ni engagement maintenant.</li>
            </ol>
            <Labeled id="of-name" label="Nom complet *"><input id="of-name" autoComplete="name" value={String(answers["contact.name"] ?? "")} onChange={(e) => set("contact.name", e.target.value)} style={inputStyle} /></Labeled>
            <Labeled id="of-email" label="E-mail *"><input id="of-email" type="email" autoComplete="email" inputMode="email" value={String(answers["contact.email"] ?? "")} onChange={(e) => set("contact.email", e.target.value)} style={inputStyle} /></Labeled>
            <Labeled id="of-wa" label="Numéro WhatsApp (facultatif)"><input id="of-wa" type="tel" autoComplete="tel" inputMode="tel" value={String(answers["contact.whatsapp"] ?? "")} onChange={(e) => set("contact.whatsapp", e.target.value)} style={inputStyle} /></Labeled>
            <Labeled id="of-city" label="Pays ou ville (facultatif)"><input id="of-city" autoComplete="address-level2" value={String(answers["contact.city"] ?? "")} onChange={(e) => set("contact.city", e.target.value)} style={inputStyle} /></Labeled>
            <div aria-hidden="true" style={{ position: "absolute", left: -9999, height: 0, overflow: "hidden" }}>
              <label>Ne pas remplir<input tabIndex={-1} autoComplete="off" value={String(answers["contact.website"] ?? "")} onChange={(e) => set("contact.website", e.target.value)} /></label>
            </div>
          </div>
        )}

        {q.type === "single" && (
          <div role="radiogroup" aria-label={q.title} style={{ display: "grid", gap: 8 }}>
            {q.choices!.map((c) => <Choice key={c.id} on={answers[q.id] === c.id} onClick={() => set(q.id, c.id)} label={c.label} hint={c.hint} role="radio" />)}
          </div>
        )}

        {q.type === "multi" && (
          <div style={{ display: "grid", gap: 8 }}>
            {q.max && <p style={countStyle}>{asList(answers[q.id]).length} sur {q.max} maximum</p>}
            {q.choices!.map((c) => <Choice key={c.id} on={asList(answers[q.id]).includes(c.id)} onClick={() => toggle(q.id, c.id, q.max)} label={c.label} hint={c.hint} role="checkbox" />)}
          </div>
        )}

        {(q.type === "cards" || q.type === "colors") && (
          <div style={{ display: "grid", gap: 10 }}>
            {(q.max ?? 1) > 1 && <p style={countStyle}>{asList(answers[q.id]).length} sur {q.max} · le numéro indique votre ordre de préférence</p>}
            <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
              {q.choices!.map((c) => {
                const chosen = asList(answers[q.id])
                const pos = chosen.indexOf(c.id)
                return <VisualCard key={c.id} choice={c} on={pos >= 0} rank={(q.max ?? 1) > 1 && pos >= 0 ? pos + 1 : 0} onClick={() => toggle(q.id, c.id, q.max)} family={service.id} />
              })}
            </div>
          </div>
        )}

        {q.type === "text" && <input aria-label={q.title} value={String(answers[q.id] ?? "")} placeholder={q.placeholder} onChange={(e) => set(q.id, e.target.value)} style={inputStyle} />}
        {q.type === "textarea" && <textarea aria-label={q.title} rows={5} value={String(answers[q.id] ?? "")} placeholder={q.placeholder} onChange={(e) => set(q.id, e.target.value)} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }} />}
        {q.type === "date" && <input aria-label={q.title} type="date" value={String(answers[q.id] ?? "")} onChange={(e) => set(q.id, e.target.value)} style={inputStyle} />}

        {q.type === "links" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <input aria-label="Lien de référence" type="url" inputMode="url" value={linkDraft} placeholder="https://…" onChange={(e) => setLinkDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addLink() } }} style={{ ...inputStyle, flex: 1 }} />
              <button type="button" onClick={addLink} style={{ ...pillBtn }}><Plus size={16} aria-hidden="true" /> Ajouter</button>
            </div>
            <Removable items={asList(answers.references)} onRemove={(i) => set("references", asList(answers.references).filter((_, x) => x !== i))} />
          </div>
        )}

        {q.type === "files" && (
          <div style={{ display: "grid", gap: 10 }}>
            <input ref={fileInput} type="file" multiple hidden onChange={(e) => addFiles(e.target.files)} />
            <button type="button" onClick={() => fileInput.current?.click()} style={{ ...pillBtn, justifySelf: "start", borderStyle: "dashed" }}><Paperclip size={16} aria-hidden="true" /> Ajouter des fichiers</button>
            <Removable items={files.map((f) => `${f.name} · ${humanSize(f.size)}`)} onRemove={(i) => setFiles((p) => p.filter((_, x) => x !== i))} />
            <p style={countStyle}>Les fichiers ne sont pas conservés dans le brouillon : ajoutez-les avant d'envoyer.</p>
          </div>
        )}

        {q.type === "optionGroup" && <OptionGroupStep service={service} groupId={q.groupId!} answers={answers} onPick={(gid, v) => set(`opt.${gid}`, v)} />}

        {isRecap && <Recap rows={summarize(service, answers)} fileCount={files.length} onEdit={(id) => { setPreviousAnswer(null); setIndex(Math.max(0, steps.findIndex((s) => s.id === id))) }} steps={steps} />}

        {canAdvise && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button type="button" aria-pressed={asList(answers[q.id]).includes(ADVICE_ID) || answers[q.id] === ADVICE_LABEL} onClick={askAdvice} style={{ ...pillBtn, background: "transparent" }}><CircleHelp size={16} aria-hidden="true" /> Je ne sais pas, conseillez-moi</button>
            {ideas.length > 0 && <button type="button" aria-expanded={ideasOpen} onClick={() => setIdeasOpen(!ideasOpen)} style={{ ...pillBtn, background: "transparent" }}><Lightbulb size={16} aria-hidden="true" /> Voir des idées</button>}
          </div>
        )}
        {ideas.length > 0 && !canAdvise && (
          <div>
            <button type="button" aria-expanded={ideasOpen} onClick={() => setIdeasOpen(!ideasOpen)} style={{ ...pillBtn, background: "transparent" }}><Lightbulb size={16} aria-hidden="true" /> Voir des idées</button>
          </div>
        )}
        {ideas.length > 0 && ideasOpen && (
          <div>
            <ul style={{ listStyle: "none", margin: "0", padding: 0, display: "grid", gap: 8 }}>
              {ideas.map((s) => (
                <li key={s.label}><button type="button" onClick={() => applySuggestion(s)} style={{ ...choiceStyle(false), width: "100%" }}>
                  <span style={{ fontWeight: 700 }}>{s.label}</span>
                  <span style={{ display: "block", fontSize: 13, color: "var(--ds-text-sec)", fontWeight: 500 }}>Utiliser cette suggestion, vous pourrez la modifier</span>
                </button></li>
              ))}
            </ul>
          </div>
        )}

        <div aria-live="polite" style={{ minHeight: 20 }}>{error && <p role="alert" style={{ ...font, margin: 0, fontSize: 14, fontWeight: 600, color: "var(--ds-danger)" }}>{error}</p>}</div>
      </div>

      <div style={{ position: "sticky", bottom: 0, marginTop: 14, padding: "12px 0 calc(12px + env(safe-area-inset-bottom))", background: "var(--ds-bg-sec)" }}>
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" disabled={at === 0 || !!busy} onClick={() => { setPreviousAnswer(null); setIndex(at - 1) }} style={{ ...pillBtn, opacity: at === 0 ? 0.4 : 1 }}><ArrowLeft size={16} aria-hidden="true" /> Retour</button>
          {isRecap ? (
            <button type="button" className="btn-orange" disabled={!!busy} onClick={() => void submit()} style={{ flex: 1, display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
              {busy ? <LoadingLogo compact /> : <Send size={16} aria-hidden="true" />} {busy ? sendingLabel : "Envoyer ma demande"}
            </button>
          ) : (
            <button type="button" className="btn-orange" onClick={next} style={{ flex: 1, display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 8 }}>{q.type === "intro" ? "Commençons" : q.type === "refine" ? "Ajouter des détails" : "Continuer"} <ArrowRight size={16} aria-hidden="true" /></button>
          )}
        </div>
        <span role="status" className="sr-only">{busy ? sendingLabel : ""}</span>
        {optionalPhase && !isRecap && (
          <button type="button" onClick={() => { setPreviousAnswer(null); setIndex(recapAt) }} className="mt-2 w-full cursor-pointer border-0 bg-transparent p-2 text-sm font-bold text-[var(--ds-accent-text)] underline">
            {q.type === "refine" ? "Envoyer ma demande maintenant" : "Passer au récapitulatif"}
          </button>
        )}
      </div>
    </Shell>
  )
}

function BriefArtwork({ scene }: { scene: "welcome" | "sent" }) {
  const welcome = scene === "welcome"
  return (
    <svg
      viewBox="0 0 160 160"
      width="160"
      height="160"
      aria-hidden="true"
      className={`mx-auto block size-32 ${welcome ? "sm:col-start-2 sm:row-start-1 sm:size-36" : "sm:size-40"}`}
    >
      <rect x="1" y="1" width="158" height="158" rx="25" fill="#1b1918" stroke="#45352d" />
      {welcome ? (
        <>
          <ellipse cx="80" cy="122" rx="52" ry="10" fill="#110f0e" />
          <g transform="rotate(-12 67 75)">
            <rect x="31" y="37" width="71" height="81" rx="6" fill="#8c6350" />
            <rect x="31" y="33" width="71" height="80" rx="6" fill="#ffe5ce" />
            <path d="M43 49h45M43 99h37" stroke="#c8a38b" strokeWidth="2" strokeLinecap="round" />
            <path d="M50 84 64 57l19 27H50Z" fill="none" stroke="#6e3726" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="74" cy="73" r="12" fill="none" stroke="#b54e26" strokeWidth="1.5" />
          </g>
          <g transform="rotate(16 103 93)">
            <rect x="83" y="79" width="49" height="25" rx="4" fill="#f7d7bf" />
            <rect x="87" y="83" width="12" height="16" rx="1.5" fill="var(--ds-accent)" />
            <rect x="101" y="83" width="12" height="16" rx="1.5" fill="#aa533b" />
            <rect x="115" y="83" width="12" height="16" rx="1.5" fill="#58312b" />
          </g>
          <g transform="rotate(35 111 55)">
            <path d="M107 27h8v52l-4 9-4-9Z" fill="var(--ds-accent)" />
            <path d="M107 79h8l-4 9Z" fill="#ffe5ce" />
            <path d="m109 84 2 4 2-4Z" fill="#312521" />
            <path d="M107 32v-5a4 4 0 0 1 8 0v5Z" fill="#ffbd93" />
          </g>
        </>
      ) : (
        <>
          <g className="opacity-0 motion-safe:animate-[brief-paper-fold_550ms_ease-in-out_both]" style={{ transformOrigin: "80px 80px" }}>
            <path d="M54 48h35l17 17v47H54Z" fill="#ffe5ce" stroke="#ffbd93" strokeWidth="2" strokeLinejoin="round" />
            <path d="M89 48v17h17M65 78h29M65 89h22" fill="none" stroke="#8c6350" strokeWidth="2" strokeLinecap="round" />
          </g>
          <g className="motion-safe:animate-[brief-plane-send_950ms_cubic-bezier(.2,.7,.3,1)_450ms_both]">
            <path d="M32 74 119 41 100 111 75 92 59 108 61 88Z" fill="#ffb48a" stroke="#ffe5ce" strokeWidth="2" strokeLinejoin="round" />
            <path d="m61 88 58-47-44 51-16 16Z" fill="#b54e26" />
            <path d="m75 92 44-51-19 70Z" fill="var(--ds-accent)" />
          </g>
          <g className="motion-safe:animate-[brief-check-in_350ms_ease-out_1400ms_both]" style={{ transformOrigin: "115px 117px" }}>
            <circle cx="115" cy="117" r="16" fill="#ffe5ce" stroke="#1b1918" strokeWidth="3" />
            <path d="m108 117 5 5 9-10" fill="none" stroke="#74331d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      )}
    </svg>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section lang="fr" style={{ background: "var(--ds-bg-sec)", padding: "32px 0 24px", minHeight: "80vh" }}>
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "0 var(--section-px, 16px)" }}>{children}</div>
    </section>
  )
}

const iconBtn: CSSProperties = { flexShrink: 0, display: "inline-flex", padding: 8, borderRadius: 999, border: "1px solid var(--ds-border)", background: "var(--ds-bg)", color: "var(--ds-text)", cursor: "pointer" }
const pillBtn: CSSProperties = { ...font, display: "inline-flex", alignItems: "center", gap: 6, padding: "11px 16px", borderRadius: 999, border: "1px solid var(--ds-border)", background: "var(--ds-bg)", color: "var(--ds-text)", fontSize: 14, fontWeight: 700, cursor: "pointer" }
const countStyle: CSSProperties = { ...font, margin: 0, fontSize: 13, color: "var(--ds-text-sec)" }
const choiceStyle = (on: boolean): CSSProperties => ({
  ...font, textAlign: "left", padding: "14px 16px", borderRadius: 14, cursor: "pointer", fontSize: 15, fontWeight: 600, color: on ? "var(--ds-accent-text)" : "var(--ds-text)",
  border: on ? "2px solid var(--ds-accent)" : "1px solid var(--ds-border)", background: on ? "var(--ds-accent-a10)" : "var(--ds-bg)",
})

function Labeled({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div style={{ display: "grid", gap: 6 }}><label htmlFor={id} style={{ ...font, fontSize: 14, fontWeight: 700, color: "var(--ds-text)" }}>{label}</label>{children}</div>
}

function Choice({ on, onClick, label, hint, role }: { on: boolean; onClick: () => void; label: string; hint?: string; role: "radio" | "checkbox" }) {
  return (
    <button type="button" role={role} aria-checked={on} onClick={onClick} style={choiceStyle(on)}>
      {label}{hint && <span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--ds-text-sec)" }}>{hint}</span>}
    </button>
  )
}

function VisualCard({ choice, on, rank, onClick }: { choice: import("../../data/orderForms/types").Choice; on: boolean; rank: number; onClick: () => void; family: number }) {
  const uploaded = useContentImage(choice.imageKey)
  const [failedSrc, setFailedSrc] = useState<string>()
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent-text)]" style={{ ...choiceStyle(on), padding: 0, overflow: "hidden", position: "relative", display: "grid" }}>
      <span style={{ aspectRatio: "3 / 2", display: "block", background: "var(--ds-bg-sec)" }}>
        {choice.swatch ? (
          <span style={{ display: "flex", height: "100%" }}>{choice.swatch.map((c) => <span key={c} style={{ flex: 1, background: c }} />)}</span>
        ) : uploaded && uploaded !== failedSrc ? (
          <img src={uploaded} alt="" loading="lazy" onError={() => setFailedSrc(uploaded)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : <StyleArt seed={choice.imageKey ?? choice.id} />}
      </span>
      <span style={{ padding: "10px 12px", fontSize: 14 }}>{choice.label}</span>
      {rank > 0 && <span aria-label={`Choix numéro ${rank}`} style={{ position: "absolute", top: 8, right: 8, width: 26, height: 26, borderRadius: 999, background: "var(--ds-accent-text)", color: "var(--ds-bg)", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 800 }}>{rank}</span>}
    </button>
  )
}

function Removable({ items, onRemove }: { items: string[]; onRemove: (i: number) => void }) {
  if (!items.length) return null
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 10, background: "var(--ds-bg-sec)", border: "1px solid var(--ds-border)" }}>
          <span style={{ ...font, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13, color: "var(--ds-text)" }}>{item}</span>
          <button type="button" aria-label={`Retirer ${item}`} onClick={() => onRemove(i)} style={{ display: "inline-flex", padding: 4, border: "none", background: "transparent", color: "var(--ds-text-sec)", cursor: "pointer" }}><X size={16} aria-hidden="true" /></button>
        </li>
      ))}
    </ul>
  )
}

function OptionGroupStep({ service, groupId, answers, onPick }: { service: PricingService; groupId: string; answers: Answers; onPick: (gid: string, v: string[]) => void }) {
  const group = groupById(service, groupId)
  if (!group) return null
  const chosen = groupSelection(group, answers)
  const pick = (id: string) => onPick(group.id, group.kind === "single" ? [id] : chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id])
  return (
    <div role={group.kind === "single" ? "radiogroup" : "group"} aria-label={group.label} style={{ display: "grid", gap: 8 }}>
      {group.options.map((o) => (
        <div key={o.id}>
          <Choice on={chosen.includes(o.id)} onClick={() => pick(o.id)} role={group.kind === "single" ? "radio" : "checkbox"} label={o.label} hint={o.hint} />
          {o.help && chosen.includes(o.id) && <p style={{ ...font, margin: "6px 4px 0", fontSize: 13, color: "var(--ds-text-sec)", lineHeight: 1.5 }}>{o.help}</p>}
        </div>
      ))}
    </div>
  )
}

function Recap({ rows, fileCount, onEdit, steps }: { rows: { title: string; value: string }[]; fileCount: number; onEdit: (id: string) => void; steps: Question[] }) {
  const idFor = (title: string) => steps.find((s) => s.title.replace(/\s*\(.*?\)\s*$/, "") === title)?.id
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <dl style={{ margin: 0, display: "grid", gap: 10 }}>
        {rows.map((r) => (
          <div key={r.title} style={{ padding: "10px 12px", borderRadius: 12, background: "var(--ds-bg-sec)" }}>
            <dt style={{ ...font, fontSize: 12, color: "var(--ds-text-sec)", display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span>{r.title}</span>
              {idFor(r.title) && <button type="button" onClick={() => onEdit(idFor(r.title)!)} style={{ border: "none", background: "none", color: "var(--ds-accent-text)", fontWeight: 700, cursor: "pointer", padding: 0 }}>Modifier</button>}
            </dt>
            <dd style={{ ...font, margin: "2px 0 0", fontSize: 14, color: "var(--ds-text)", overflowWrap: "anywhere" }}>{r.value}</dd>
          </div>
        ))}
      </dl>
      {fileCount > 0 && <p style={countStyle}>{fileCount} fichier(s) joint(s)</p>}
      <div style={{ padding: 14, borderRadius: 14, border: "1px solid var(--ds-border)" }}>
        <strong>Et ensuite ?</strong>
        <p style={{ ...font, margin: "6px 0 0", fontSize: 13, color: "var(--ds-text-sec)" }}>L’équipe INOV lira vos réponses et vous recontactera avec une proposition adaptée, sans engagement.</p>
      </div>
    </div>
  )
}
