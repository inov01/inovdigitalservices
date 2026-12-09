import { useState, useEffect, useMemo } from "react"
import { createPortal } from "react-dom"
import { Link } from "react-router"
import { ArrowRight, Clock, PenTool, Palette, Globe, AlertTriangle, Monitor, Clapperboard, Package, Printer, CreditCard, Sparkles, Presentation, Share2, AtSign, FileText, Image as ImageIcon, Type, Tag, BookOpen, Camera, MessageCircle, Megaphone, Feather, Quote, Mail, Search, ShoppingBag, Heart, TrendingUp, Wallet, RefreshCw, X, ExternalLink, Layers, Wand2, Film, type LucideIcon } from "lucide-react"
import AutoCarousel from "./AutoCarousel"
import useModal from "../hooks/useModal"
import { useSettings } from "../context/AppSettings"
import { track } from "../lib/analytics"
import type { Lang } from "../i18n/translations"
import { api, type AdminBlog } from "../lib/api"
import { ARTICLES, ARTICLE_SLUG, ARTICLE_IMAGE, SLUG_TO_ID, UI, type Article, type ArticleSummary } from "../data/blogArticles"
import { useBlogBodies } from "../hooks/useBlogBodies"
import logo from "../imports/logo.webp"

// Portfolio work categories that illustrate each article's service topic.
// Empty array = no matching client work yet (the showcase section stays hidden).
export const ARTICLE_WORK_CATEGORIES: Record<string, string[]> = {
  "logo":      ["Création de Logo", "Logo Existant"],
  "couleurs":  ["Branding Complet", "Conception Graphique"],
  "presence":  ["Affiche Réseaux Sociaux", "Promotion en Ligne"],
  "erreurs":   ["Branding Complet", "Création de Logo"],
  "site":      [],
  "video":     ["Montage Vidéo", "Animation de Logo", "Motion Design"],
  "packaging": ["Packaging Design"],
  "print":     ["Flyers & Affiches"],
  "carte":        ["Carte de Visite"],
  "motion":       ["Motion Design", "Animation de Logo", "Montage Vidéo"],
  "presentation": [],
  "reseaux":      ["Affiche Réseaux Sociaux", "Promotion en Ligne"],
  "instagram":    ["Affiche Réseaux Sociaux"],
  "flyer":        ["Flyers & Affiches"],
  "affiche":      ["Flyers & Affiches"],
  "typographie":  ["Conception Graphique", "Création de Logo"],
  "nom":          ["Création de Logo"],
  "charte":       ["Branding Complet"],
  "services":     ["Conception Graphique", "Montage Vidéo"],
  "whatsapp":     ["Promotion en Ligne"],
  "ads":          ["Promotion en Ligne", "Affiche Réseaux Sociaux"],
  "storytelling": ["Branding Complet"],
  "slogan":       ["Branding Complet", "Création de Logo"],
  "newsletter":   [],
  "seo":          [],
  "ecommerce":    ["Promotion en Ligne"],
  "fidelisation": [],
  "tendances":    ["Conception Graphique"],
  "budget":       ["Branding Complet"],
  "refonte":      ["Logo Existant", "Création de Logo"],
}

// Demonstrative icon per article topic.
export const ARTICLE_ICON: Record<string, LucideIcon> = {
  "logo":     PenTool,
  "couleurs": Palette,
  "presence": Globe,
  "erreurs":  AlertTriangle,
  "site":      Monitor,
  "video":     Clapperboard,
  "packaging": Package,
  "print":     Printer,
  "carte":        CreditCard,
  "motion":       Sparkles,
  "presentation": Presentation,
  "reseaux":      Share2,
  "instagram":    AtSign,
  "flyer":        FileText,
  "affiche":      ImageIcon,
  "typographie":  Type,
  "nom":          Tag,
  "charte":       BookOpen,
  "services":     Sparkles,
  "whatsapp":     MessageCircle,
  "ads":          Megaphone,
  "storytelling": Feather,
  "slogan":       Quote,
  "newsletter":   Mail,
  "seo":          Search,
  "ecommerce":    ShoppingBag,
  "fidelisation": Heart,
  "tendances":    TrendingUp,
  "budget":       Wallet,
  "refonte":      RefreshCw,
  "communication-visuelle": Megaphone,
  "moodboard":    Palette,
  "reel":         Clapperboard,
  "carrousel":    ImageIcon,
  "banniere":     Monitor,
  "coherence":    BookOpen,
  "retouche":     Camera,
  "infographie":  TrendingUp,
  "miniature":    ImageIcon,
  "montage":      Clapperboard,
  "vectorisation":   Layers,
  "pixelisation":    ImageIcon,
  "ia-design":       Wand2,
  "animation-flyer": Film,
}

// Royalty-free autoplay clips (Pexels, free license, hotlink-friendly) shown
// inline in motion/video articles so the client sees the medium in action.
export const ARTICLE_VIDEO: Record<string, { url: string; alt: string }> = {
  "video": {
    url: "https://videos.pexels.com/video-files/7699548/7699548-sd_960_540_30fps.mp4",
    alt: "Montage vidéo en cours sur un logiciel professionnel",
  },
  "motion": {
    url: "https://videos.pexels.com/video-files/11387730/11387730-sd_960_540_30fps.mp4",
    alt: "Formes et couleurs abstraites en mouvement, motion design",
  },
}

// Localized captions for the inline media (one animated clip + one real project).
export const MEDIA_CAPTION: Record<string, { video: string; work: string }> = {
  fr: { video: "Aperçu animé, un exemple du rendu final.", work: "Une réalisation INOV pour ce type de service" },
  en: { video: "Animated preview, an example of the final result.", work: "An INOV project for this type of service" },
  es: { video: "Vista previa animada, un ejemplo del resultado final.", work: "Un proyecto de INOV para este tipo de servicio" },
  ht: { video: "Apèsi anime, yon egzanp rannman final la.", work: "Yon reyalizasyon INOV pou tip sèvis sa a" },
  pt: { video: "Pré-visualização animada, um exemplo do resultado final.", work: "Um projeto INOV para este tipo de serviço" },
  it: { video: "Anteprima animata, un esempio del risultato finale.", work: "Un progetto INOV per questo tipo di servizio" },
  de: { video: "Animierte Vorschau, ein Beispiel für das Endergebnis.", work: "Ein INOV-Projekt für diese Art von Service" },
  ar: { video: "معاينة متحركة, مثال على النتيجة النهائية.", work: "مشروع من INOV لهذا النوع من الخدمات" },
}

export { ARTICLES, ARTICLE_SLUG, ARTICLE_IMAGE, UI }
export type { Article }

// Map an admin-authored blog onto the render-time Article shape.
export function adminBlogToArticle(b: AdminBlog): Article {
  return { id: b.id, tag: b.tag || "Blog", read: b.read || 3, title: b.title, excerpt: b.excerpt, body: b.body }
}

// Shared hook: fetch admin blog overrides once and expose the merged article
// list for the active language plus resolvers for image/slug that fall back to
// admin-supplied values. Used by the blog section, the list page and the
// article page so all three stay in sync.
export function useBlogArticles() {
  const { lang } = useSettings()
  const [added, setAdded] = useState<AdminBlog[]>([])
  const [removed, setRemoved] = useState<string[]>([])
  const [settingsStatus, setSettingsStatus] = useState<"loading" | "ready" | "failed">("loading")

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 6000)
    let active = true
    api.getSettings(controller.signal)
      .then((r) => {
        if (!active) return
        const s = r.settings ?? {}
        if (Array.isArray(s.blogsAdded)) setAdded(s.blogsAdded)
        if (Array.isArray(s.blogsRemoved)) setRemoved(s.blogsRemoved)
        setSettingsStatus("ready")
      })
      .catch(() => { if (active) setSettingsStatus("failed") })
      .finally(() => clearTimeout(timeout))
    return () => { active = false; controller.abort(); clearTimeout(timeout) }
  }, [])

  const base = ARTICLES[lang] ?? ARTICLES.fr
  const articles = useMemo<(ArticleSummary & { body?: string[] })[]>(() => {
    const rm = new Set(removed)
    return [...base.filter((a) => !rm.has(a.id)), ...added.map(adminBlogToArticle)]
  }, [base, added, removed])

  const imageFor = (id: string): { url: string; alt: string } | undefined => {
    if (Object.prototype.hasOwnProperty.call(ARTICLE_IMAGE, id)) return ARTICLE_IMAGE[id]
    const b = added.find((x) => x.id === id)
    return b?.image ? { url: b.image, alt: b.title } : undefined
  }
  const slugFor = (id: string): string => {
    if (Object.prototype.hasOwnProperty.call(ARTICLE_SLUG, id)) return ARTICLE_SLUG[id]
    const b = added.find((x) => x.id === id)
    return b?.slug || id
  }
  const idFromSlug = (slug: string): string => {
    const staticId = SLUG_TO_ID.get(slug)
    if (staticId) return staticId
    const b = added.find((x) => (x.slug || x.id) === slug || x.id === slug)
    return b?.id ?? slug
  }

  return { articles, added, removed, imageFor, slugFor, idFromSlug, settingsStatus }
}

export function Paragraph({ text, id }: { text: string; id?: string }) {
  if (text.startsWith("## ")) {
    return <h2 id={id} style={{ fontFamily: "'Outfit', sans-serif", fontSize: 21, fontWeight: 800, color: "#000", margin: "28px 0 8px", scrollMarginTop: "calc(var(--header-h) + 16px)" }}>{text.slice(3)}</h2>
  }
  return <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, color: "var(--ds-text-sec)", lineHeight: 1.75, marginBottom: 14 }}>{text}</p>
}

const ALL_LABEL: Record<Lang, string> = {
  fr: "Voir tous les articles", en: "See all articles", es: "Ver todos los artículos",
  ht: "Wè tout atik yo", pt: "Ver todos os artigos", it: "Vedi tutti gli articoli",
  de: "Alle Artikel ansehen", ar: "عرض كل المقالات",
}

const CLOSE_LABEL: Record<Lang, string> = {
  fr: "Fermer", en: "Close", es: "Cerrar", ht: "Fèmen", pt: "Fechar", it: "Chiudi", de: "Schließen", ar: "إغلاق",
}

const FULL_PAGE_LABEL: Record<Lang, string> = {
  fr: "Ouvrir en page complète", en: "Open full page", es: "Abrir en página completa",
  ht: "Louvri nan paj konplè", pt: "Abrir em página completa", it: "Apri a pagina intera",
  de: "Ganze Seite öffnen", ar: "فتح الصفحة كاملة",
}

// In-place article reader: opens the full article over the blog section so the
// visitor stays in context instead of navigating away. A link still offers the
// standalone page for sharing / SEO.
// Multilingual engagement outro shown at the bottom of every article that has a video.
const VIDEO_OUTRO: Record<string, {
  question: string; shareCta: string; contactCta: string; whatsappLabel: string; devisLabel: string
}> = {
  fr: {
    question: "Et toi, quelle est ta plus grande difficulté en design ou communication ? Dis-nous en commentaire 👇",
    shareCta: "Si cet article t'a été utile, partage-le à quelqu'un qui en a besoin, ça nous aide beaucoup à grandir !",
    contactCta: "Tu as un projet design, web ou branding ? On est là pour t'aider.",
    whatsappLabel: "Écrire sur WhatsApp", devisLabel: "Demander un devis",
  },
  en: {
    question: "What's your biggest challenge in design or communication? Tell us in the comments 👇",
    shareCta: "If this article helped you, share it with someone who needs it, it helps us grow a lot!",
    contactCta: "Got a design, web or branding project? We're here to help.",
    whatsappLabel: "Message us on WhatsApp", devisLabel: "Request a quote",
  },
  es: {
    question: "¿Cuál es tu mayor dificultad en diseño o comunicación? Cuéntanos en los comentarios 👇",
    shareCta: "Si este artículo te fue útil, compártelo con alguien que lo necesite, ¡nos ayuda mucho a crecer!",
    contactCta: "¿Tienes un proyecto de diseño, web o branding? Estamos aquí para ayudarte.",
    whatsappLabel: "Escríbenos por WhatsApp", devisLabel: "Pedir un presupuesto",
  },
  ht: {
    question: "Ki pi gwo difikilte ou genyen nan design oswa kominikasyon? Di nou nan kòmantè yo 👇",
    shareCta: "Si atik sa a te ede w, pataje l ak yon moun ki bezwen l, sa ede nou grandi anpil!",
    contactCta: "Ou gen yon pwojè design, entènèt oswa branding? Nou la pou ede w.",
    whatsappLabel: "Ekri nou sou WhatsApp", devisLabel: "Mande yon devis",
  },
  pt: {
    question: "Qual é o seu maior desafio em design ou comunicação? Conte-nos nos comentários 👇",
    shareCta: "Se este artigo te ajudou, compartilhe com alguém que precisa, isso nos ajuda muito a crescer!",
    contactCta: "Tem um projeto de design, web ou branding? Estamos aqui para ajudar.",
    whatsappLabel: "Fale conosco no WhatsApp", devisLabel: "Pedir um orçamento",
  },
  it: {
    question: "Qual è la tua più grande difficoltà nel design o nella comunicazione? Dimmelo nei commenti 👇",
    shareCta: "Se questo articolo ti è stato utile, condividilo con chi ne ha bisogno, ci aiuta molto a crescere!",
    contactCta: "Hai un progetto di design, web o branding? Siamo qui per aiutarti.",
    whatsappLabel: "Scrivici su WhatsApp", devisLabel: "Richiedere un preventivo",
  },
  de: {
    question: "Was ist deine größte Herausforderung im Design oder in der Kommunikation? Schreib es uns in die Kommentare 👇",
    shareCta: "Wenn dir dieser Artikel geholfen hat, teile ihn mit jemandem, der ihn braucht, das hilft uns sehr zu wachsen!",
    contactCta: "Hast du ein Design-, Web- oder Branding-Projekt? Wir helfen gerne.",
    whatsappLabel: "Schreib uns auf WhatsApp", devisLabel: "Angebot anfordern",
  },
  ar: {
    question: "ما هو أكبر تحدٍّ تواجهه في التصميم أو التواصل؟ أخبرنا في التعليقات 👇",
    shareCta: "إذا أفادك هذا المقال، شاركه مع من يحتاجه, هذا يساعدنا كثيراً على النمو!",
    contactCta: "هل لديك مشروع تصميم، ويب، أو هوية بصرية؟ نحن هنا لمساعدتك.",
    whatsappLabel: "راسلنا على واتساب", devisLabel: "طلب عرض سعر",
  },
}

function VideoOutro({ lang, articleId }: { lang: Lang; articleId: string }) {
  const copy = VIDEO_OUTRO[lang] ?? VIDEO_OUTRO.fr
  const vid = ARTICLE_VIDEO[articleId]
  if (!vid) return null
  return (
    <div style={{
      marginTop: 32, borderRadius: "var(--r-xl)", overflow: "hidden",
      background: "linear-gradient(135deg, #FF6B35 0%, #F7931E 100%)",
      padding: "28px 28px 24px", color: "#fff",
    }}>
      <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 800, lineHeight: 1.5, margin: "0 0 12px" }}>
        {copy.question}
      </p>
      <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14.5, lineHeight: 1.6, margin: "0 0 20px", opacity: 0.92 }}>
        {copy.shareCta}
      </p>
      <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14.5, lineHeight: 1.6, margin: "0 0 16px", fontWeight: 700 }}>
        {copy.contactCta}
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <a
          href="https://wa.me/50936255920"
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 18px", borderRadius: "var(--r-md)", background: "rgba(255,255,255,0.22)", border: "1.5px solid rgba(255,255,255,0.6)", color: "#fff", fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 700, textDecoration: "none", backdropFilter: "blur(4px)" }}>
          💬 {copy.whatsappLabel}
        </a>
        <a
          href="/devis"
          style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 18px", borderRadius: "var(--r-md)", background: "#fff", color: "#FF6B35", fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 800, textDecoration: "none" }}>
          ✦ {copy.devisLabel}
        </a>
      </div>
    </div>
  )
}

function ArticleModal({ article, slug, lang, ui, onClose }: {
  article: Article
  slug: string
  lang: Lang
  ui: { read: string }
  onClose: () => void
}) {
  const ref = useModal<HTMLDivElement>(true, onClose)
  const Icon = ARTICLE_ICON[article.id] ?? Globe
  const img = ARTICLE_IMAGE[article.id]
  const vid = ARTICLE_VIDEO[article.id]
  const isRTL = lang === "ar"

  return createPortal(
    <div
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "clamp(12px, 4vh, 56px) 16px", overflowY: "auto",
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={article.title}
        dir={isRTL ? "rtl" : "ltr"}
        style={{
          position: "relative", width: "100%", maxWidth: 780, background: "#fff", borderRadius: "var(--r-xl)",
          overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.4)", outline: "none",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          aria-label={CLOSE_LABEL[lang] ?? CLOSE_LABEL.fr}
          style={{
            position: "absolute", top: 14, insetInlineEnd: 14, zIndex: 3, width: 40, height: 40, borderRadius: "50%",
            background: "rgba(255,255,255,0.92)", backdropFilter: "blur(6px)", border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ds-ink, #111)",
            boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
          }}
        >
          <X size={20} />
        </button>

        {/* Hero, animated clip when available, else the cover image */}
        <div style={{ width: "100%", height: "clamp(180px, 34vw, 320px)", background: "var(--ds-bg-sec)", overflow: "hidden", position: "relative" }}>
          {vid ? (
            <video src={vid.url} poster={img?.url} autoPlay muted loop playsInline preload="metadata" aria-label={vid.alt}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          ) : img && (
            <img loading="lazy" decoding="async" src={img.url} alt={img.alt} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          )}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, transparent 45%, rgba(0,0,0,0.45) 100%)" }} />
          <div style={{
            position: "absolute", bottom: 16, insetInlineStart: 20, width: 48, height: 48, borderRadius: "var(--r-lg)",
            background: "var(--ds-accent-grad)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 8px 22px var(--ds-accent-a45)",
          }}>
            <Icon size={22} aria-hidden="true" />
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "28px clamp(20px, 5vw, 44px) 36px", maxHeight: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <span style={{
              fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: 0.5,
              textTransform: "uppercase", color: "var(--ds-accent-text)", background: "var(--ds-accent-a10)", padding: "5px 11px", borderRadius: "var(--r-full)",
            }}>{article.tag}</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: "'Outfit', sans-serif", fontSize: 12.5, color: "var(--ds-text-faint)" }}>
              <Clock size={13} /> {article.read} {ui.read}
            </span>
          </div>

          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: "clamp(1.6rem, 4vw, 2.2rem)", fontWeight: 800, color: "#000", lineHeight: 1.22, marginBottom: 22 }}>{article.title}</h2>

          {article.body.map((p, i) => (
            <Paragraph key={i} text={p} />
          ))}

          <VideoOutro lang={lang} articleId={article.id} />

          <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid rgba(0,0,0,0.08)" }}>
            <Link
              to={`/blog/${slug}`}
              onClick={() => track("blog_read", { article: article.id, from: "modal_fullpage" })}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 700, color: "var(--ds-accent-text)", textDecoration: "none" }}
            >
              {FULL_PAGE_LABEL[lang] ?? FULL_PAGE_LABEL.fr} <ExternalLink size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function Blog() {
  const { lang, t } = useSettings()
  const ui = UI[lang] ?? UI.fr
  const { articles, imageFor, slugFor } = useBlogArticles()
  // Article opened in-place, without leaving the blog section.
  const [openId, setOpenId] = useState<string | null>(null)
  const openSummary = articles.find((a) => a.id === openId)
  const { bodies, failed } = useBlogBodies(lang, !!openSummary && !openSummary.body)
  const openBody = openSummary && (openSummary.body ?? bodies?.[openSummary.id])
  const openArticle = openSummary && openBody ? { ...openSummary, body: openBody } : null

  return (
    <section id="blog" style={{ background: "var(--ds-bg-sec)", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 var(--section-px)" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ marginBottom: 20 }}>
            <span className="section-tag"><span className="dot-pulse" />{ui.tag}</span>
          </div>
          <h2 className="section-title" style={{ marginBottom: 16 }}>{ui.title}</h2>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 17.6, color: "var(--ds-text-sec)", maxWidth: 560, margin: "0 auto", lineHeight: 1.7 }}>{ui.sub}</p>
        </div>

        <AutoCarousel visibleCount={3} mobileVisibleCount={1} interval={5000}>
          {articles.map((a) => {
            const Icon = ARTICLE_ICON[a.id] ?? Globe
            const img = imageFor(a.id)
            return (
            <article
              key={a.id}
              className="card blog-card-hover"
              role="button"
              tabIndex={0}
              aria-label={`${ui.cta}: ${a.title}`}
              onClick={() => { track("blog_read", { article: a.id, from: "section_modal" }); setOpenId(a.id) }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  track("blog_read", { article: a.id, from: "section_modal" })
                  setOpenId(a.id)
                }
              }}
              style={{ cursor: "pointer", display: "flex", flexDirection: "column", boxSizing: "border-box", height: "100%", overflow: "hidden", padding: 0 }}
            >
              {/* Cover image */}
              <div style={{ position: "relative", width: "100%", height: 180, background: "var(--ds-bg-card-hover)", flexShrink: 0, overflow: "hidden" }}>
                {img && (
                  <img
                    src={img.url}
                    alt={img.alt}
                    loading="lazy"
                    className="blog-card-img"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.4s ease" }}
                  />
                )}
                {/* Gradient scrim */}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.28) 100%)" }} />
                {/* Topic icon badge */}
                <div style={{
                  position: "absolute", bottom: 14, left: 14,
                  width: 40, height: 40, borderRadius: "var(--r-md)",
                  background: "var(--ds-accent-grad)", color: "#fff",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 4px 14px rgba(var(--ds-accent-rgb),0.5)",
                }}>
                  <Icon size={20} aria-hidden="true" />
                </div>
              </div>

              {/* Card body */}
              <div style={{ padding: "22px 24px 24px", display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <span style={{
                    fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: 0.5,
                    textTransform: "uppercase", color: "var(--ds-accent-text)", background: "var(--ds-accent-a10)", padding: "5px 11px", borderRadius: "var(--r-full)",
                  }}>{a.tag}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: "'Outfit', sans-serif", fontSize: 12.5, color: "var(--ds-text-faint)" }}>
                    <Clock size={13} /> {a.read} {ui.read}
                  </span>
                </div>
                <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 19, fontWeight: 800, color: "var(--ds-text)", marginBottom: 10, lineHeight: 1.3 }}>{a.title}</h3>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, color: "var(--ds-text-sec)", lineHeight: 1.65, marginBottom: 18, flex: 1 }}>{a.excerpt}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 700, color: "var(--ds-accent-text)" }}>
                    {ui.cta} <ArrowRight size={16} />
                  </span>
                  <img loading="lazy" decoding="async" src={logo} alt="INOV" style={{ height: 20, width: "auto", objectFit: "contain", opacity: 0.5 }} />
                </div>
              </div>
            </article>
            )
          })}
        </AutoCarousel>

        <style>{`
          .blog-card-hover:hover .blog-card-img { transform: scale(1.05); }
        `}</style>

        <div style={{ display: "flex", justifyContent: "center", marginTop: 48 }}>
          <Link
            to="/blog"
            className="btn-secondary"
            onClick={() => track("blog_see_all", {})}
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            {ALL_LABEL[lang] ?? ALL_LABEL.fr} <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {openSummary && !openArticle && (
        <p role="status">
          {failed ? <Link to={`/blog/${slugFor(openSummary.id)}?lang=${lang}`}>{ui.cta}</Link> : t.loader.loading}
        </p>
      )}
      {openArticle && (
        <ArticleModal
          article={openArticle}
          slug={slugFor(openArticle.id)}
          lang={lang}
          ui={ui}
          onClose={() => setOpenId(null)}
        />
      )}
    </section>
  )
}
