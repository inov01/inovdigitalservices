import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react"
import Hero from "../components/Hero"
import Services from "../components/Services"
import WhyUs from "../components/WhyUs"
import BriefLinks from "../components/BriefLinks"
import RevealSection from "../components/RevealSection"
import PageNav from "../components/PageNav"
import { useSettings } from "../context/AppSettings"

// Code-split heavy sections, load only when they scroll into view.
// Blog, Newsletter, Referral and About were removed from the homepage to keep
// the funnel focused: Blog lives at /blog, and the referral (ambassador) program
// lives in the client account (/compte).
const Portfolio   = lazy(() => import("../components/Portfolio"))
const Testimonials = lazy(() => import("../components/Testimonials"))
const FAQ         = lazy(() => import("../components/FAQ"))
const OnlinePromo = lazy(() => import("../components/OnlinePromo"))
const Pricing = lazy(() => import("../components/Pricing"))
const Contact = lazy(() => import("../components/Contact"))

function SectionFallback({ id }: { id: string }) {
  return (
    <div id={id} style={{ padding: "80px var(--section-px)", overflow: "hidden" }} aria-hidden="true">
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div className="sk" style={{ height: 14, width: "22%", borderRadius: "var(--r-sm)", marginBottom: 20 }} />
        <div className="sk" style={{ height: 36, width: "55%", borderRadius: "var(--r-md)", marginBottom: 14 }} />
        <div className="sk" style={{ height: 16, width: "38%", borderRadius: "var(--r-sm)", marginBottom: 10 }} />
        <div className="sk" style={{ height: 16, width: "32%", borderRadius: "var(--r-sm)", marginBottom: 48 }} />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={i === 0 ? "sk" : "sk hidden md:block"} style={{ height: 220, borderRadius: "var(--r-xl)" }} />
          ))}
        </div>
      </div>
    </div>
  )
}

function DeferredSection({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { rootMargin: "500px 0px" })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const fallback = <SectionFallback id={id} />
  return (
    <div ref={ref} data-section-anchor={id}>
      {visible ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  )
}

export default function Home() {
  const { region } = useSettings()

  return (
    <>
      {/* Above-the-fold, eager, no reveal. Dark format scoped to the hero only. */}
      <div className="dark">
        <Hero />
      </div>

      {/* ── Core conversion funnel ───────────────────────────────────────────
         Ordered so credibility precedes the price ask: what we do (Services) →
         visual proof (Portfolio) → social proof (Testimonials) → differentiators
         (WhyUs) → the price (Pricing) → objection handling right at the moment of
         doubt (FAQ) → conversion actions (BriefLinks). Secondary marketing
         sections follow below so they never dilute this decision path. */}
      <RevealSection delay={0}>
        <Services />
      </RevealSection>

      <DeferredSection id="portfolio"><Portfolio /></DeferredSection>

      <DeferredSection id="testimonials"><Testimonials /></DeferredSection>

      <RevealSection delay={0}>
        <WhyUs />
      </RevealSection>

      <DeferredSection id="pricing"><Pricing /></DeferredSection>

      <DeferredSection id="faq"><FAQ /></DeferredSection>

      <RevealSection delay={0}>
        <BriefLinks />
      </RevealSection>

      {region === "HT" && (
        <DeferredSection id="promo-en-ligne">
          {/* Offre Haïti ("augmentez votre visibilité"), dark format */}
          <div className="dark">
            <OnlinePromo />
          </div>
        </DeferredSection>
      )}

      <DeferredSection id="contact"><Contact /></DeferredSection>

      <PageNav />
    </>
  )
}
