import { useEffect, useMemo, useRef, useState } from "react"
import { ImagePlus, RotateCcw, Search, Save } from "lucide-react"
import { LANGS, loadDict, type Lang } from "../../i18n/translations"
import { SITE_IMAGES } from "../../data/siteImages"
import { styleCardSlots } from "../../data/orderForms/forms"
import {
  EMPTY_CONTENT, fetchSiteContent, flattenTexts, saveSiteContent, uploadSiteImage, type SiteContent,
} from "../../lib/siteContent"
import { btn, btnPrimary, card, input } from "./shared"

type Slot = { key: string; label: string; src?: string }
const SITE_SLOTS: Slot[] = SITE_IMAGES.map((i) => ({ key: i.key, label: i.label, src: i.src }))
const CARD_SLOTS: Slot[] = styleCardSlots()
const PAGE_SIZE = 40
const MAX_LENGTH = 4000

export default function SiteContentAdmin() {
  const [content, setContent] = useState<SiteContent>(EMPTY_CONTENT)
  const [lang, setLang] = useState<Lang>("fr")
  const [defaults, setDefaults] = useState<Record<string, string>>({})
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const fileTarget = useRef<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => { fetchSiteContent().then(setContent).catch(() => setError("Impossible de charger les modifications actuelles.")) }, [])
  useEffect(() => {
    let active = true
    loadDict(lang).then((dict) => { if (active) setDefaults(flattenTexts(dict)) }).catch(() => { if (active) setDefaults({}) })
    return () => { active = false }
  }, [lang])

  const overrides = content.texts[lang] ?? {}
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return Object.entries(defaults).filter(([path, text]) =>
      !needle || path.toLowerCase().includes(needle) || text.toLowerCase().includes(needle) || (overrides[path] ?? "").toLowerCase().includes(needle))
  }, [defaults, query, overrides])
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const visible = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const changedCount = Object.values(content.texts).reduce((sum, list) => sum + Object.keys(list).length, 0) + Object.keys(content.images).length

  function setText(path: string, value: string) {
    setDirty(true); setMessage("")
    setContent((prev) => {
      const next = { ...(prev.texts[lang] ?? {}) }
      if (value === defaults[path]) delete next[path]; else next[path] = value
      const texts = { ...prev.texts, [lang]: next }
      if (!Object.keys(next).length) delete texts[lang]
      return { ...prev, texts }
    })
  }

  function setImage(key: string, url: string | null) {
    setDirty(true); setMessage("")
    setContent((prev) => {
      const images = { ...prev.images }
      if (url) images[key] = url; else delete images[key]
      return { ...prev, images }
    })
  }

  async function pickImage(file: File | undefined) {
    const key = fileTarget.current
    if (!file || !key || busy) return
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 6 * 1024 * 1024) {
      setError("Choisissez une image PNG, JPEG ou WebP de 6 Mo maximum."); return
    }
    setBusy(true); setError("")
    try { setImage(key, await uploadSiteImage(file)) }
    catch (e) { if (!(e instanceof Error && e.message === "STEP_UP_CANCELLED")) setError(e instanceof Error ? e.message : "L’envoi a échoué.") }
    finally { setBusy(false); if (fileInput.current) fileInput.current.value = "" }
  }

  async function save() {
    if (busy) return
    setBusy(true); setError(""); setMessage("")
    try { await saveSiteContent(content); setDirty(false); setMessage("Modifications publiées. Elles apparaissent sur le site sous une minute.") }
    catch (e) { if (!(e instanceof Error && e.message === "STEP_UP_CANCELLED")) setError(e instanceof Error ? e.message : "L’enregistrement a échoué.") }
    finally { setBusy(false) }
  }

  function renderSlots(title: string, slots: Slot[]) {
    return (
      <div style={{ display: "grid", gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 15 }}>{title}</h3>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
          {slots.map((slot) => {
            const custom = content.images[slot.key]
            const shown = custom ?? slot.src
            return (
              <figure key={slot.key} style={{ margin: 0, display: "grid", gap: 8 }}>
                <div style={{ background: "repeating-conic-gradient(#8883 0 25%, transparent 0 50%) 50% / 16px 16px", borderRadius: 10, height: 110, display: "grid", placeItems: "center", overflow: "hidden" }}>
                  {shown ? <img src={shown} alt={slot.label} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /> : <span style={{ fontSize: 12, opacity: 0.7, padding: 8, textAlign: "center" }}>Illustration par défaut</span>}
                </div>
                <figcaption style={{ fontSize: 13 }}>{slot.label}{custom ? " (modifiée)" : ""}</figcaption>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="button" style={btn} disabled={busy} onClick={() => { fileTarget.current = slot.key; fileInput.current?.click() }}>
                    <ImagePlus size={15} aria-hidden="true" /> {custom ? "Remplacer" : "Ajouter"}
                  </button>
                  {custom && <button type="button" style={btn} onClick={() => setImage(slot.key, null)}><RotateCcw size={15} aria-hidden="true" /> Restaurer</button>}
                </div>
              </figure>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <section style={{ ...card, display: "grid", gap: 20 }} aria-labelledby="site-content-title">
      <div>
        <h2 id="site-content-title" style={{ margin: 0, fontSize: 18 }}>Textes et images du site</h2>
        <p style={{ margin: "6px 0 0", opacity: 0.75, fontSize: 14 }}>
          Chaque modification remplace le contenu d’origine ; « Restaurer » le rétablit. Les tarifs, cartes de service, portfolio,
          blog et formations se modifient dans leurs onglets dédiés. Dans les textes, <code>**mot**</code> met le mot en couleur
          et <code>{"\\n"}</code> insère un retour à la ligne.
        </p>
      </div>

      <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void pickImage(e.target.files?.[0])} />
      {renderSlots("Images du site", SITE_SLOTS)}
      {renderSlots("Cartes de style des formulaires de commande (une illustration par défaut s'affiche tant qu'aucune image n'est envoyée)", CARD_SLOTS)}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <select aria-label="Langue" style={{ ...input, width: "auto" }} value={lang} onChange={(e) => { setLang(e.target.value as Lang); setPage(0) }}>
          {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
        <label style={{ position: "relative", flex: "1 1 220px" }}>
          <span className="sr-only" style={{ position: "absolute", left: -9999 }}>Rechercher un texte</span>
          <Search size={15} aria-hidden="true" style={{ position: "absolute", left: 10, top: 12, opacity: 0.6 }} />
          <input style={{ ...input, paddingLeft: 32 }} placeholder="Rechercher un texte ou un emplacement" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }} />
        </label>
        <button type="button" style={btnPrimary} disabled={busy || !dirty} onClick={() => void save()}>
          <Save size={15} aria-hidden="true" /> {busy ? "Publication…" : "Publier les modifications"}
        </button>
      </div>
      <div aria-live="polite" style={{ fontSize: 13 }}>
        {error && <p role="alert" style={{ color: "#e5484d", margin: 0 }}>{error}</p>}
        {message && <p role="status" style={{ margin: 0 }}>{message}</p>}
        {!error && !message && <p style={{ margin: 0, opacity: 0.7 }}>{changedCount} élément(s) personnalisé(s) · {rows.length} texte(s) dans cette langue</p>}
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        {visible.map(([path, original]) => {
          const value = overrides[path] ?? original
          const modified = path in overrides
          return (
            <label key={path} style={{ display: "grid", gap: 4 }}>
              <span style={{ fontSize: 12, opacity: 0.65, display: "flex", justifyContent: "space-between", gap: 8 }}>
                <code>{path}</code>
                {modified && <button type="button" onClick={(e) => { e.preventDefault(); setText(path, original) }} style={{ ...btn, padding: "2px 8px", fontSize: 12 }}>Restaurer</button>}
              </span>
              <textarea
                style={{ ...input, minHeight: value.length > 90 ? 84 : 44, resize: "vertical", borderColor: modified ? "var(--ds-accent)" : undefined }}
                maxLength={MAX_LENGTH} value={value} onChange={(e) => setText(path, e.target.value)}
              />
            </label>
          )
        })}
        {!visible.length && <p style={{ opacity: 0.7 }}>Aucun texte ne correspond à cette recherche.</p>}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", alignItems: "center" }}>
        <button type="button" style={btn} disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</button>
        <span style={{ fontSize: 13 }}>Page {page + 1} sur {pageCount}</span>
        <button type="button" style={btn} disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>Suivant</button>
      </div>
    </section>
  )
}
