// Admin dashboard shell: data fetch, grouped sidebar, header, content switch.
import { useEffect, useMemo, useRef, useState } from "react"
import {
  LayoutDashboard, Inbox, Mail, Settings as SettingsIcon, LogOut,
  Trash2, RefreshCw, Download, ExternalLink, Loader2, ShieldCheck, Wallet,
  Search, TrendingUp, Users, Bell, ArrowUpDown, Phone, X, Copy, Check, Receipt,
  KeyRound, Smartphone, FileText, Tags, Plus, Send,
  Package, Image as ImageIcon, Eye, EyeOff, LayoutGrid, Newspaper, Link2,
  ClipboardList, CalendarClock, Sparkles, Star, MessageSquareQuote,
  GraduationCap, Handshake, Clock, MapPin, AtSign, Globe, MessageCircle, CheckCircle2,
  ChevronDown,
} from "lucide-react"
import { pricingServices, tierValues, TIER_KEYS, type PricingService, type TierKey } from "../../data/services"
import { albums as portfolioAlbums } from "../../data/portfolio"
import { serviceProcedures, procedureToText, type ServiceProcedure } from "../../data/serviceProcedures"
import { loadReminders, saveReminders, newReminderId, kindLabel, downloadICS, ensureNotificationPermission, fireNotification, type Reminder, type ReminderKind } from "../../lib/reminders"
import { ARTICLES, ARTICLE_SLUG, type Article } from "../../components/Blog"
import { LANGS, type Lang } from "../../i18n/translations"
import { REGIONS, type RegionCode } from "../../data/regions"
import { registerStepUpVerifier } from "../../lib/stepup"
import { useAdminAuth } from "../../hooks/useAdminAuth"
import { useSessionTimeout, ADMIN_SESSION_POLICY } from "../../hooks/useSessionTimeout"
import { supabase } from "../../lib/supabaseClient"
import { adminApi, api, type Lead, type LeadItem, type Subscriber, type SiteSettings, type Campaign, type AdminService, type AdminWork, type AdminAlbum, type AdminBlog, type AssistantMessage, type Testimonial, type Formation, type Collaborateur, type Eventualite, type EventualiteInput } from "../../lib/api"
import { useSettings } from "../../context/AppSettings"
import logoDark from "../../imports/logo_pour_fond_noir.webp"
import logoLight from "../../imports/logo.webp"
import { SITE_URL, EMAIL_LOGO_DARK, NL_LANGS, NL_INTRO, STATUSES, STATUS_LABEL, STATUS_COLOR, PAY_STATUS_LABEL, SORT_LABEL, TIER_FR, shell, card, btn, btnPrimary, input, STYLE, sectionTitle, smallLabel, Stat, Toolbar, Chip, matchLead, sortLeads, downloadCsv, withLocalAmounts, esc, fmtMoney, receiptNo, localMultiplier, svcLineAmount, firstName, replyGreeting, amountLabel, mailtoReply, waReply, waServiceReply, buildReceiptHtml, printReceipt, buildProformaHtml, buildDeliveryHtml, printDoc, ListSkeleton, Field, BriefAttachments, EditField, ProcedureCard, Empty, buildNewsletterHtml, AdminStyle, type SortKey, type SvcLine, type NlArticle } from "./shared"
import { NAV_GROUPS, HOME_ITEM, ALL_ITEMS, DESCRIPTIONS, itemFor, groupOf, type Tab } from "./nav"
import CommandPalette from "./CommandPalette"
import HomeTab from "./HomeTab"
import { StepUpModal } from "./auth"
import { LeadsTab, PaymentsTab, ReviewsTab, DocumentsTab } from "./tabs/commercial"
import { FormationTab, CollaborateursTab, PricingTab, ServicesTab, PortfolioTab, BlogTab } from "./tabs/contenu"
import { NewsletterTab, CampaignsTab, LinksTab, RemindersEmailTab } from "./tabs/marketing"
import EmailPreviews from "./EmailPreviews"
import { SocialRepliesTab } from "./tabs/social"
import { ProceduresTab, AssistantTab, RemindersTab, EventualitesTab } from "./tabs/outils"
import { SettingsTab } from "./tabs/systeme"
import SiteContentAdmin from "./SiteContentAdmin"
import FormationScriptsTab from "./FormationScriptsTab"
import ProfilTab from "./ProfilTab"

// ── Dashboard ─────────────────────────────────────────────────────────────────
// Section keys + grouped navigation config live in ./admin/nav.
const TAB_KEYS = new Set<Tab>(ALL_ITEMS.map((i) => i.key))

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  // Deep-linkable: /admin#payments restores the section on load.
  const initialTab = (() => {
    const h = (typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "") as Tab
    return TAB_KEYS.has(h) ? h : "home"
  })()
  const [tab, setTabState] = useState<Tab>(initialTab)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // Collapsible groups; auto-open the group holding the active tab. Persisted.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem("adm-open-groups")
      if (raw) return JSON.parse(raw)
    } catch { /* ignore */ }
    return Object.fromEntries(NAV_GROUPS.map((g) => [g.label, true]))
  })

  function setTab(next: Tab) {
    setTabState(next)
    setMenuOpen(false)
    try { window.location.hash = next === "home" ? "" : next } catch { /* ignore */ }
    const main = document.getElementById("adm-content")
    if (main) main.scrollIntoView({ block: "start", behavior: "auto" })
  }

  // Keep sidebar/tab in sync with browser back/forward hash changes.
  useEffect(() => {
    function onHash() {
      const h = window.location.hash.replace(/^#/, "") as Tab
      setTabState(TAB_KEYS.has(h) ? h : "home")
    }
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  // ⌘K / Ctrl+K toggles the command palette.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault(); setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Ensure the active tab's group is expanded whenever it changes.
  useEffect(() => {
    const g = groupOf(tab)
    if (g) setOpenGroups((prev) => (prev[g] ? prev : { ...prev, [g]: true }))
  }, [tab])
  useEffect(() => {
    try { localStorage.setItem("adm-open-groups", JSON.stringify(openGroups)) } catch { /* ignore */ }
  }, [openGroups])
  const [leads, setLeads] = useState<Lead[]>([])
  const [subs, setSubs] = useState<Subscriber[]>([])
  const [reviews, setReviews] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    setLoading(true)
    try {
      const [l, s, r] = await Promise.all([adminApi.listLeads(), adminApi.listSubscribers(), adminApi.listTestimonials()])
      setLeads(l.leads); setSubs(s.subscribers); setReviews(r.testimonials)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { refresh() }, [])

  const pendingReviews = useMemo(() => reviews.filter((r) => r.status === "pending").length, [reviews])

  // Payments tab groups declared payments (MonCash/NatCash/BUH) AND Upwork
  // card requests, both need an action from us (verify a payment, or send the
  // Upwork contract link within 24h).
  const payLeads = useMemo(() => leads.filter((l) => l.source === "payment" || l.source === "upwork_request"), [leads])
  const otherLeads = useMemo(() => leads.filter((l) => l.source !== "payment" && l.source !== "upwork_request"), [leads])

  const stats = useMemo(() => {
    const newCount = otherLeads.filter((l) => l.status === "new").length
    const pipeline = otherLeads
      .filter((l) => l.status !== "lost" && typeof l.total === "number")
      .reduce((sum, l) => sum + (l.total ?? 0), 0)
    const won = otherLeads
      .filter((l) => l.status === "won" && typeof l.total === "number")
      .reduce((sum, l) => sum + (l.total ?? 0), 0)
    const payPending = payLeads.filter((l) => l.status === "new" || l.status === "contacted").length
    return { total: otherLeads.length, newCount, pipeline, won, subs: subs.length, payPending }
  }, [otherLeads, payLeads, subs])

  // Live counts shown as pills next to the relevant sections.
  const counts: Partial<Record<Tab, number>> = {
    leads: otherLeads.length, payments: payLeads.length,
    reviews: pendingReviews, newsletter: subs.length,
  }

  const current = itemFor(tab)
  const currentGroup = groupOf(tab)

  function navBtn(key: Tab, label: string, icon: React.ReactNode, count?: number) {
    const active = tab === key
    return (
      <button key={key} onClick={() => setTab(key)} className={`adm-navbtn${active ? " is-active" : ""}`}
        aria-current={active ? "page" : undefined}>
        <span className="adm-navicon">{icon}</span>
        <span className="adm-navlabel">{label}</span>
        {typeof count === "number" && count > 0 && <span className="adm-navcount">{count}</span>}
      </button>
    )
  }

  const urgent = stats.newCount + stats.payPending + pendingReviews
  const initial = (email || "A").charAt(0).toUpperCase()

  // Mobile bottom bar: the four destinations used most, plus the full menu.
  const bottom: { key: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: "home", label: "Accueil", icon: HOME_ITEM.icon },
    { key: "leads", label: "Devis", icon: itemFor("leads").icon, count: counts.leads ? stats.newCount : 0 },
    { key: "payments", label: "Paiements", icon: itemFor("payments").icon, count: stats.payPending },
  ]

  return (
    <div className="dark adm-scope" style={shell}>
      <style>{STYLE}</style>
      <a href="#adm-content" className="adm-skip">Aller au contenu</a>
      <StepUpModal email={email} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onGo={setTab} />

      <div className="adm-app">
        {menuOpen && <div className="adm-scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />}

        <aside className={`adm-side${menuOpen ? " is-open" : ""}`} aria-label="Navigation de l'administration">
          <div className="adm-brand">
            <img src={logoDark} alt="INOV" style={{ height: 26 }} />
            <button className="adm-closemenu" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu"><X size={20} /></button>
          </div>

          <button className="adm-search" onClick={() => { setPaletteOpen(true); setMenuOpen(false) }} aria-label="Recherche rapide (Ctrl+K)">
            <Search size={16} /><span>Aller à...</span><kbd>⌘K</kbd>
          </button>

          <nav className="adm-nav" aria-label="Sections">
            {navBtn("home", HOME_ITEM.label, HOME_ITEM.icon)}
            {NAV_GROUPS.map((g) => {
              const open = openGroups[g.label] !== false
              const hasActive = g.items.some((it) => it.key === tab)
              return (
                <div key={g.label} className="adm-navgroup">
                  <button className="adm-grouphd" aria-expanded={open}
                    onClick={() => setOpenGroups((p) => ({ ...p, [g.label]: !open }))}>
                    <span>{g.label}</span>
                    {!open && hasActive && <i className="adm-dot" aria-hidden="true" />}
                    <ChevronDown size={14} style={{ marginInlineStart: "auto", transition: "transform 0.15s", transform: open ? "rotate(0deg)" : "rotate(-90deg)" }} />
                  </button>
                  {open && <div className="adm-groupitems">{g.items.map((it) => navBtn(it.key, it.label, it.icon, counts[it.key]))}</div>}
                </div>
              )
            })}
          </nav>

          <div className="adm-user">
            <span className="adm-avatar" aria-hidden="true">{initial}</span>
            <span className="adm-useremail" title={email}>{email}</span>
            <button className="adm-logout" onClick={onSignOut} aria-label="Déconnexion" title="Déconnexion"><LogOut size={17} /></button>
          </div>
        </aside>

        <div className="adm-col">
          {/* Mobile top bar */}
          <header className="adm-mobilebar">
            <button className="adm-menubtn" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu"><LayoutGrid size={20} /></button>
            <img src={logoDark} alt="INOV" style={{ height: 22 }} />
            <button className="adm-menubtn" onClick={() => setPaletteOpen(true)} aria-label="Rechercher"><Search size={20} /></button>
          </header>

          <main id="adm-content" className="adm-content" aria-busy={loading}>
            {tab !== "home" && (
              <div className="adm-pagehd">
                <div style={{ minWidth: 0 }}>
                  <div className="adm-eyebrow">{currentGroup}</div>
                  <h1 className="adm-title"><span className="adm-titleicon">{current.icon}</span>{current.label}</h1>
                  <p className="adm-desc">{DESCRIPTIONS[tab]}</p>
                </div>
                <button className="adm-refresh" onClick={refresh} aria-label="Actualiser les données">
                  <RefreshCw size={15} aria-hidden="true" style={loading ? { animation: "spin 0.8s linear infinite" } : undefined} /><span>Actualiser</span>
                </button>
              </div>
            )}
            {tab === "home" && <HomeTab stats={stats} pendingReviews={pendingReviews} loading={loading} onRefresh={refresh} onGo={setTab} />}
            {tab === "leads" && <LeadsTab leads={otherLeads} loading={loading} onChange={refresh} />}
            {tab === "payments" && <PaymentsTab leads={payLeads} loading={loading} onChange={refresh} />}
            {tab === "reviews" && <ReviewsTab reviews={reviews} loading={loading} onChange={refresh} />}
            {tab === "links" && <LinksTab />}
            {tab === "social" && <SocialRepliesTab />}
            {tab === "assistant" && <AssistantTab />}
            {tab === "reminders" && <RemindersTab />}
            {tab === "procedures" && <ProceduresTab />}
            {tab === "scripts" && <FormationScriptsTab />}
            {tab === "documents" && <DocumentsTab leads={leads} onChange={refresh} />}
            {tab === "content" && <SiteContentAdmin />}
            {tab === "pricing" && <PricingTab />}
            {tab === "services" && <ServicesTab />}
            {tab === "portfolio" && <PortfolioTab />}
            {tab === "blog" && <BlogTab />}
            {tab === "formation" && <FormationTab />}
            {tab === "collaborateurs" && <CollaborateursTab />}
            {tab === "eventualites" && <EventualitesTab />}
            {tab === "newsletter" && <NewsletterTab subs={subs} loading={loading} onChange={refresh} />}
            {tab === "campaigns" && <CampaignsTab subs={subs} adminEmail={email} />}
            {tab === "reminder-emails" && <RemindersEmailTab adminEmail={email} />}
            {tab === "email-previews" && <EmailPreviews />}
            {tab === "cv" && <ProfilTab />}
            {tab === "settings" && <SettingsTab />}
          </main>
        </div>

        {/* Mobile bottom bar */}
        <nav className="adm-bottombar" aria-label="Accès rapide">
          {bottom.map((b) => (
            <button key={b.key} onClick={() => setTab(b.key)} className={tab === b.key ? "is-active" : ""} aria-current={tab === b.key ? "page" : undefined}>
              <span className="adm-bicon">{b.icon}{!!b.count && <i>{b.count}</i>}</span><span>{b.label}</span>
            </button>
          ))}
          <button onClick={() => setMenuOpen(true)} aria-label="Menu complet">
            <span className="adm-bicon"><LayoutGrid size={18} />{urgent > 0 && <i>{urgent}</i>}</span><span>Menu</span>
          </button>
        </nav>
      </div>
    </div>
  )
}

export default Dashboard
