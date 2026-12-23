import { useState, useEffect, type CSSProperties } from "react"
import { Link } from "react-router"
import { ArrowRight, Pause, Play, Sparkles } from "lucide-react"
import { track } from "../lib/analytics"
import useIsMobile from "../hooks/useIsMobile"
import useReducedMotion from "../hooks/useReducedMotion"
import { useSettings } from "../context/AppSettings"
import { renderRich } from "../i18n/renderRich"

import rosie from "../imports/Rosie_Cocktail.webp"
import rosieLabel from "../imports/Cocktail_Rosie.webp"
import missMister from "../imports/1-1_jpg.webp"
import sdi from "../imports/4-1.webp"
import oxeBeerWings from "../imports/2-2_jpg.webp"
import sdiBrandBoard from "../imports/1-3_jpg.webp"
import parrots from "../imports/2_jpg.webp"
import physioBirthdayMassage from "../imports/10_png.webp"
import moniKBoutikProducts from "../imports/7.webp"
import ralinesLogo from "../imports/1-2.webp"

// Chosen for visual impact and variety: product, event, signage, food, branding, education, wellness.
const SHOWCASE = [
  { id: "rosie", client: "Rosie Cocktail", image: rosie },
  { id: "miss-mister-renaissance", client: "Miss & Mister Renaissance", image: missMister },
  { id: "sdi", client: "SDI", image: sdi },
  { id: "oxe-food", client: "OXÉ Food", image: oxeBeerWings },
  { id: "sdi", client: "SDI", image: sdiBrandBoard },
  { id: "parrots", client: "Parrots", image: parrots },
  { id: "physio", client: "PhysioHaiti", image: physioBirthdayMassage },
  { id: "moni-k-boutik", client: "Moni-K Boutik", image: moniKBoutikProducts },
  { id: "ralines-cosmetics", client: "Raline's Cosmetics", image: ralinesLogo },
  { id: "rosie", client: "Rosie Cocktail", image: rosieLabel },
] as const

const COPY = {
  fr: ["Une image de marque qui **inspire confiance** dès le premier regard.", "Logos, flyers, vidéos et motion design. Racontez-nous votre projet simplement : on vous guide de l’idée à la livraison, sans jargon.", "Parler de mon projet"],
  en: ["A brand image that **earns trust** at first glance.", "Logos, flyers, videos and motion design. Tell us about your project in simple words: we guide you from idea to delivery, no jargon.", "Tell us about your project"],
  es: ["Una imagen de marca que **inspira confianza** desde el primer vistazo.", "Logos, folletos, videos y motion design. Cuéntanos tu proyecto con palabras sencillas: te guiamos de la idea a la entrega, sin jerga.", "Hablar de mi proyecto"],
  ht: ["Yon imaj mak ki **bay konfyans** depi premye gade a.", "Logo, flyer, videyo ak motion design. Di nou pwojè w la ak mo senp: nou gide w depi lide a jiska livrezon, san jagon.", "Pale de pwojè mwen"],
  pt: ["Uma imagem de marca que **inspira confiança** à primeira vista.", "Logotipos, flyers, vídeos e motion design. Conte seu projeto com palavras simples: guiamos você da ideia à entrega, sem jargão.", "Falar sobre meu projeto"],
  it: ["Un’immagine di marca che **ispira fiducia** al primo sguardo.", "Loghi, volantini, video e motion design. Raccontaci il tuo progetto con parole semplici: ti guidiamo dall’idea alla consegna, senza gergo.", "Parlare del mio progetto"],
  de: ["Ein Markenauftritt, der **Vertrauen weckt**, schon auf den ersten Blick.", "Logos, Flyer, Videos und Motion Design. Erzähl uns einfach von deinem Projekt: Wir begleiten dich von der Idee bis zur Lieferung, ohne Fachjargon.", "Über mein Projekt sprechen"],
  ar: ["صورة علامة تجارية **تبني الثقة** من النظرة الأولى.", "شعارات ومنشورات وفيديوهات وموشن ديزاين. احكِ لنا عن مشروعك بكلمات بسيطة: نرافقك من الفكرة إلى التسليم، دون مصطلحات معقدة.", "لنتحدث عن مشروعي"],
} as const

const CAPTIONS = {
  fr: ["Un visuel produit qui met une boisson en scène.", "Une affiche d’événement élégante pour un concours.", "Une identité visuelle mise en situation sur une enseigne.", "Un flyer gourmand pour le « Spécial Bière & Wings ».", "Logo, couleurs et typographies réunis sur une planche de marque.", "Un visuel pour faire connaître des cours de langue.", "Un flyer festif qui présente quatre forfaits de massage d’anniversaire.", "Un visuel qui réunit Kafelakou, Manbayiti et Chokolakay dans un décor naturel.", "Un monogramme en forme de flamme pour une marque de cosmétiques."],
  en: ["A product visual that stages a drink.", "An elegant event poster for a pageant.", "A visual identity applied to signage.", "A mouthwatering flyer for a beer and wings special.", "A brand board bringing together the logo, colours and typography.", "A visual promoting language classes.", "A festive flyer showcasing four birthday massage packages.", "A product visual showcasing Kafelakou, Manbayiti and Chokolakay in a natural setting.", "A flame-shaped monogram for a cosmetics brand."],
  es: ["Un visual de producto que pone en escena una bebida.", "Un cartel de evento elegante para un concurso.", "Una identidad visual aplicada a un letrero.", "Un folleto apetecible para una promoción de cerveza y alitas.", "Una lámina de marca que reúne el logotipo, los colores y las tipografías.", "Una pieza para promocionar cursos de idiomas.", "Un folleto festivo que presenta cuatro paquetes de masaje para cumpleaños.", "Una pieza que presenta Kafelakou, Manbayiti y Chokolakay en un entorno natural.", "Un monograma en forma de llama para una marca de cosméticos."],
  ht: ["Yon vizyèl pwodwi ki mete yon bwason an valè.", "Yon afich evènman elegan pou yon konkou.", "Yon idantite vizyèl sou yon ansèy.", "Yon afich ki fè bouch dlo pou yon pwomosyon byè ak zèl poul.", "Yon planch ki rasanble logo, koulè ak polis mak la.", "Yon vizyèl pou fè moun konnen kou lang yo.", "Yon afich fèt ki prezante kat pakè masaj pou anivèsè.", "Yon vizyèl ki mete Kafelakou, Manbayiti ak Chokolakay an valè nan yon dekorasyon natirèl.", "Yon logo ki bay lèt R fòm yon flanm pou yon mak pwodui bote."],
  pt: ["Um visual de produto que valoriza uma bebida.", "Um cartaz de evento elegante para um concurso.", "Uma identidade visual aplicada à sinalização.", "Um flyer apetitoso para uma promoção de cerveja e asas de frango.", "Um painel de marca que reúne logotipo, cores e tipografia.", "Uma peça para divulgar aulas de idiomas.", "Um flyer festivo que apresenta quatro pacotes de massagem para aniversários.", "Uma peça que destaca Kafelakou, Manbayiti e Chokolakay em um cenário natural.", "Um monograma em forma de chama para uma marca de cosméticos."],
  it: ["Un visual di prodotto che valorizza una bevanda.", "Una locandina elegante per un concorso.", "Un’identità visiva applicata a un’insegna.", "Un volantino invitante per una promozione di birra e alette di pollo.", "Una tavola di marca che riunisce logo, colori e tipografia.", "Una grafica per promuovere corsi di lingua.", "Un volantino festoso che presenta quattro pacchetti di massaggi per il compleanno.", "Una grafica che presenta Kafelakou, Manbayiti e Chokolakay in un ambiente naturale.", "Un monogramma a forma di fiamma per un marchio di cosmetici."],
  de: ["Ein Produktvisual, das ein Getränk in Szene setzt.", "Ein elegantes Veranstaltungsplakat für einen Wettbewerb.", "Ein visuelles Erscheinungsbild auf einem Firmenschild.", "Ein appetitlicher Flyer für ein Bier-und-Chicken-Wings-Angebot.", "Eine Markenübersicht mit Logo, Farben und Typografie.", "Ein Motiv zur Bewerbung von Sprachkursen.", "Ein festlicher Flyer mit vier Massagepaketen zum Geburtstag.", "Ein Produktmotiv, das Kafelakou, Manbayiti und Chokolakay in natürlicher Umgebung zeigt.", "Ein flammenförmiges Monogramm für eine Kosmetikmarke."],
  ar: ["تصميم منتج يُبرز مشروباً.", "ملصق فعالية أنيق لمسابقة.", "هوية بصرية مطبقة على لافتة.", "منشور ترويجي شهي لعرض البيرة وأجنحة الدجاج.", "لوحة هوية بصرية تجمع الشعار والألوان والخطوط.", "تصميم للترويج لدورات اللغة.", "منشور احتفالي يعرض أربع باقات تدليك لأعياد الميلاد.", "تصميم يعرض منتجات Kafelakou وManbayiti وChokolakay في أجواء طبيعية.", "شعار يصوغ حرف R على هيئة لهب لعلامة مستحضرات تجميل."],
} as const

const ROSIE_LABEL_CAPTION: Record<keyof typeof CAPTIONS, string> = {
  fr: "Une étiquette fruitée pour le cocktail Grenadia Melon.",
  en: "A fruit-inspired label for the Grenadia Melon cocktail.",
  es: "Una etiqueta de inspiración frutal para el cóctel Grenadia Melon.",
  ht: "Yon etikèt ki mete fwi yo an valè pou koktèl Grenadia Melon an.",
  pt: "Um rótulo com inspiração nas frutas para o coquetel Grenadia Melon.",
  it: "Un’etichetta ispirata alla frutta per il cocktail Grenadia Melon.",
  de: "Ein fruchtiges Etikett für den Grenadia-Melon-Cocktail.",
  ar: "ملصق مستوحى من الفاكهة لكوكتيل Grenadia Melon.",
}

// Animated count-up for the hero stat numbers. Eases from 0 to `end` on mount;
// jumps straight to the value when the user prefers reduced motion.
function CountUp({ end, duration = 1300, reduced }: { end: number; duration?: number; reduced: boolean }) {
  const [n, setN] = useState(reduced ? end : 0)
  useEffect(() => {
    if (reduced) { setN(end); return }
    let raf = 0
    const start = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setN(Math.round(eased * end))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [end, duration, reduced])
  return <>{n}</>
}

const SHOWCASE_MS = 5000

function HeroShowcase({ isMobile, reduced }: { isMobile: boolean; reduced: boolean }) {
  const { t, lang } = useSettings()
  const [principal, setPrincipal] = useState(0)
  const [paused, setPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)

  useEffect(() => {
    if (reduced || paused || interacting) return
    const timer = setInterval(() => setPrincipal((p) => (p + 1) % SHOWCASE.length), SHOWCASE_MS)
    return () => clearInterval(timer)
  }, [reduced, paused, interacting])

  // A little smaller on phones: the carousel now sits above the main button.
  const cardW = isMobile ? 176 : 256
  const sideX = isMobile ? 104 : 152
  const height = isMobile ? 252 : 410

  const total = SHOWCASE.length

  // Map an image's offset from the principal to a visible position:
  //  offset 0        → center (principal, largest)
  //  offset 1        → right neighbour
  //  offset total-1  → left neighbour (the previous principal, receding)
  //  everything else → hidden behind the stack, faded out
  const slotFor = (offset: number) => {
    if (offset === 0) return { x: 0, y: 0, scale: 1, z: 4, opacity: 1, blur: 0, rot: 0 }
    if (offset === 1) return { x: sideX, y: -6, scale: 0.74, z: 3, opacity: 0.96, blur: 0, rot: -15 }
    if (offset === total - 1) return { x: -sideX, y: -6, scale: 0.74, z: 3, opacity: 0.96, blur: 0, rot: 15 }
    return { x: 0, y: 26, scale: 0.5, z: 0, opacity: 0, blur: 4, rot: 0 }
  }

  const figStyle = (offset: number): CSSProperties => {
    const s = slotFor(offset)
    return {
      position: "absolute",
      top: "50%",
      left: "50%",
      width: cardW,
      margin: 0,
      transformOrigin: "center center",
      transform: `translate(-50%, -50%) translate(${s.x}px, ${s.y}px) scale(${s.scale}) perspective(1000px) rotateY(${s.rot}deg)`,
      opacity: s.opacity,
      zIndex: s.z,
      filter: s.blur ? `blur(${s.blur}px)` : "none",
      transition: reduced
        ? "none"
        : "transform 0.95s cubic-bezier(0.22,1,0.36,1), opacity 0.95s ease, filter 0.95s ease",
      borderRadius: "var(--r-xl)",
      overflow: "hidden",
      background: "var(--ds-bg-sec)",
      boxShadow: "0 30px 68px rgba(0,0,0,0.34), 0 0 0 1px rgba(0,0,0,0.06)",
      willChange: "transform, opacity",
    }
  }

  return (
    <div className="min-w-0" onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}>
      <div style={{ position: "relative", height, width: "100%" }} aria-hidden="true">
      {/* Warm glow anchoring the stack */}
      <div style={{
        position: "absolute", top: "8%", left: "10%", width: "80%", height: "82%",
        background: "radial-gradient(circle at 50% 45%, rgba(var(--ds-accent-rgb),0.24), transparent 64%)",
        filter: "blur(12px)", pointerEvents: "none",
      }} />
      {SHOWCASE.map(({ image }, i) => {
        const offset = (i - principal + total) % total
        const visible = offset <= 1 || offset === total - 1
        // Keep the outgoing left card until its transition finishes. Don't request
        // the rest of the visual pool until a card joins the visible stack.
        const shouldRender = visible || (!reduced && offset === total - 2)
        return (
          <figure key={image} style={figStyle(offset)}>
            {shouldRender && (
              <div className="relative isolate aspect-[4/5] w-full overflow-hidden">
                <span
                  className="pointer-events-none absolute inset-0 scale-125 bg-cover bg-center blur-xl brightness-65 saturate-125"
                  style={{ backgroundImage: `url("${image}")` }}
                />
                <img
                  src={image}
                  alt=""
                  fetchPriority={i === 0 ? "high" : "low"}
                  decoding="async"
                  className="relative block h-full w-full object-contain"
                />
              </div>
            )}
          </figure>
        )
      })}
      </div>
      <div className="mx-auto grid min-h-20 max-w-sm gap-1 px-3 text-center">
        <Link to={`/portfolio/${SHOWCASE[principal].id}`} onFocus={() => setPaused(true)} className="justify-self-center font-bold text-[var(--ds-text)] underline decoration-[var(--ds-accent)] underline-offset-4">
          {SHOWCASE[principal].client}
        </Link>
        <p className="m-0 min-h-10 text-sm text-[var(--ds-text-sec)]">
          {SHOWCASE[principal].image === rosieLabel ? ROSIE_LABEL_CAPTION[lang] : CAPTIONS[lang][principal]}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1" dir="ltr">
        {SHOWCASE.map(({ image, client }, i) => (
          <button key={image} type="button" aria-label={`${t.a11y.goToSlide} ${i + 1} · ${client}`} aria-current={i === principal ? "true" : undefined}
            onFocus={() => setPaused(true)} onClick={() => { setPaused(true); setPrincipal(i) }} className="grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-full">
            <span className={`h-1 rounded-full ${i === principal ? "w-8 bg-[var(--ds-accent)]" : "w-4 bg-[var(--ds-border-strong)]"}`} />
          </button>
        ))}
        {!reduced && <button type="button" aria-label={paused ? t.a11y.play : t.a11y.pause} onClick={() => setPaused(!paused)}
          className="grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-full text-[var(--ds-text-sec)]">
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>}
      </div>
    </div>
  )
}

export default function Hero() {
  const isMobile = useIsMobile()
  const reduced = useReducedMotion()
  const { t, lang } = useSettings()
  const [title, subtitle, estimateLabel] = COPY[lang]
  const anim = (cls: string) => (reduced ? undefined : cls)

  return (
    <section
      id="home"
      style={{
        background: "linear-gradient(180deg, var(--ds-bg) 0%, var(--ds-bg-sec) 100%)",
        paddingTop: isMobile ? 32 : 56,
        paddingBottom: isMobile ? 48 : 80,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <style>{`
        @keyframes hero-fade-up {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes glow-pulse { 0%,100% { opacity: 0.55 } 50% { opacity: 0.85 } }
        .hero-slide-in { animation: hero-fade-up 0.35s cubic-bezier(0.22,1,0.36,1) both; }
        .hero-slide-in-delay { animation: hero-fade-up 0.35s cubic-bezier(0.22,1,0.36,1) 0.06s both; }
        .hero-slide-in-delay2 { animation: hero-fade-up 0.35s cubic-bezier(0.22,1,0.36,1) 0.12s both; }
        .hero-slide-in-delay3 { animation: hero-fade-up 0.35s cubic-bezier(0.22,1,0.36,1) 0.18s both; }
        .hero-btn-primary {
          display: inline-flex; align-items: center; justify-content: center; gap: 9px;
          padding: 15px 30px;
          background: var(--ds-accent-btn-grad);
          color: #fff;
          text-shadow: 0 1px 2px rgba(0,0,0,0.25);
          border-radius: var(--r-full);
          border: 1.5px solid rgba(255,255,255,0.4); cursor: pointer;
          font-family: var(--font-outfit); font-size: 15px; font-weight: 700;
          text-decoration: none; white-space: nowrap;
          box-shadow: 0 8px 32px rgba(var(--ds-accent-rgb),0.28), inset 0 1px 0 rgba(255,255,255,0.4);
          transition: all 0.25s ease;
        }
        .hero-btn-primary:hover { filter: brightness(1.08); transform: translateY(-2px); box-shadow: 0 14px 40px rgba(var(--ds-accent-rgb),0.4), inset 0 1px 0 rgba(255,255,255,0.5); }
        .hero-btn-ghost {
          display: inline-flex; align-items: center; justify-content: center; gap: 9px;
          padding: 14px 28px;
          background: transparent;
          color: var(--ds-text);
          border-radius: var(--r-full); border: 1.5px solid var(--ds-border-strong); cursor: pointer;
          font-family: var(--font-outfit); font-size: 15px; font-weight: 600;
          text-decoration: none; white-space: nowrap;
          transition: all 0.25s ease;
        }
        .hero-btn-ghost:hover { background: var(--ds-bg-card-hover); border-color: var(--ds-text); color: var(--ds-text); transform: translateY(-2px); }
        .hero-tag {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 6px 16px;
          border: 1.5px solid rgba(255,255,255,0.22);
          border-radius: var(--r-full);
          background: rgba(17,17,17,0.72);
          backdrop-filter: blur(6px);
          font-family: var(--font-outfit);
          font-size: 11.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
          color: #fff;
        }
        .hero-stat-divider { width: 1px; height: 40px; background: var(--ds-border); align-self: center; }
      `}</style>

      {/* Background decoration, orange radial glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: isMobile ? "5%" : "10%",
          right: isMobile ? "-20%" : "2%",
          width: isMobile ? "70vw" : "48vw",
          height: isMobile ? "70vw" : "48vw",
          background: "radial-gradient(circle, var(--ds-accent-a18) 0%, transparent 68%)",
          animation: reduced ? undefined : "glow-pulse 6s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: isMobile ? "0 20px" : "0 32px",
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1.1fr 0.9fr",
          gap: isMobile ? 44 : 64,
          alignItems: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* The promise stays visible while the projects move. */}
        <div>
          {/* Tag */}
          <div className={anim("hero-slide-in")} style={{ marginBottom: isMobile ? 22 : 30 }}>
            <span className="hero-tag">
              <Sparkles size={12} aria-hidden="true" />
              {t.hero.slides[0].tag}
            </span>
          </div>

          {/* Title */}
          <h1
            className={`hero-title ${anim("hero-slide-in-delay") ?? ""}`.trim()}
            style={{
              maxWidth: 780,
              marginBottom: isMobile ? 18 : 24,
              color: "var(--ds-text)",
              fontSize: isMobile ? "clamp(2rem, 8vw, 3rem)" : "clamp(2.2rem, 5vw, 4rem)",
            }}
          >
            {renderRich(title)}
          </h1>

          {/* Subtitle */}
          <p
            className={anim("hero-slide-in-delay2")}
            style={{
              fontFamily: "var(--font-outfit)",
              fontSize: isMobile ? 15.5 : 18,
              fontWeight: 400,
              lineHeight: 1.7,
              color: "var(--ds-text-sec)",
              maxWidth: 540,
              marginBottom: isMobile ? 20 : 40,
            }}
          >
            {subtitle}
          </p>

          {/* Phones: the moving projects come first, right above the main button. */}
          {isMobile && (
            <div className={anim("hero-slide-in-delay2")} style={{ marginBottom: 28 }}>
              <HeroShowcase isMobile reduced={reduced} />
            </div>
          )}

          {/* Actions */}
          <div
            className={anim("hero-slide-in-delay2")}
            style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: isMobile ? 40 : 52 }}
          >
            <a
              href="#briefs"
              className="hero-btn-primary"
              onClick={() => track("quote_cta_click", { source: "hero" })}
              style={isMobile ? { flex: "1 1 100%", justifyContent: "center" } : undefined}
            >
              {estimateLabel} <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a href="#portfolio" className="hero-btn-ghost" style={isMobile ? { flex: "1 1 100%", justifyContent: "center" } : undefined}>
              {t.hero.ctaPortfolio}
            </a>
          </div>

          {/* Stats */}
          <div
            className={anim("hero-slide-in-delay3")}
            style={{
              borderTop: "1px solid var(--ds-border)",
              paddingTop: isMobile ? 28 : 36,
              display: "flex",
              gap: isMobile ? 28 : 40,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <div key="stat-brands">
              <div style={{ fontFamily: "var(--font-outfit)", fontSize: isMobile ? 34 : 44, fontWeight: 900, color: "var(--ds-text)", lineHeight: 1, letterSpacing: "-0.02em" }}>
                <span style={{ color: "var(--ds-accent)" }}><CountUp end={20} reduced={reduced} /></span>
                <span style={{ color: "var(--ds-accent)", fontSize: isMobile ? 28 : 36 }}>+</span>
              </div>
              <div style={{ fontFamily: "var(--font-outfit)", fontSize: 13, color: "var(--ds-text-muted)", marginTop: 6, fontWeight: 500, letterSpacing: "0.01em" }}>{t.hero.statBrands}</div>
            </div>
            <div key="stat-divider" className="hero-stat-divider" />
            <div key="stat-visuals">
              <div style={{ fontFamily: "var(--font-outfit)", fontSize: isMobile ? 34 : 44, fontWeight: 900, color: "var(--ds-text)", lineHeight: 1, letterSpacing: "-0.02em" }}>
                <span style={{ color: "var(--ds-accent)" }}><CountUp end={80} reduced={reduced} /></span>
                <span style={{ color: "var(--ds-accent)", fontSize: isMobile ? 28 : 36 }}>+</span>
              </div>
              <div style={{ fontFamily: "var(--font-outfit)", fontSize: 13, color: "var(--ds-text-muted)", marginTop: 6, fontWeight: 500, letterSpacing: "0.01em" }}>{t.hero.statVisuals}</div>
            </div>
          </div>

        </div>

        {!isMobile && <HeroShowcase isMobile={false} reduced={reduced} />}
      </div>
    </section>
  )
}
