import { useEffect, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { ArrowLeft, ArrowUpRight, ImageIcon, Play, Search } from "lucide-react"
import { useSettings } from "../context/AppSettings"
import type { Lang } from "../i18n/translations"
import { galleryCategories, gallerySearchKey, galleryWorks, type GalleryWork } from "../data/pricingGallery"
import { workPoster, ytThumb } from "../data/portfolio"
import { applyPageMeta } from "../lib/seo"

const COPY: Record<Lang, [string, string, string, string, string, string, string, string, string]> = {
  fr: ["Galerie des réalisations", "Retour aux tarifs", "Rechercher un projet ou un service", "Toutes les catégories", "Autres catégories", "Aucun résultat dans cette sélection.", "Effacer la recherche", "Voir le projet", "Voir la vidéo"],
  en: ["Project gallery", "Back to pricing", "Search for a project or service", "All categories", "Other categories", "No results in this selection.", "Clear search", "View project", "Watch video"],
  es: ["Galería de proyectos", "Volver a tarifas", "Buscar un proyecto o servicio", "Todas las categorías", "Otras categorías", "No hay resultados en esta selección.", "Borrar búsqueda", "Ver proyecto", "Ver vídeo"],
  ht: ["Galri pwojè yo", "Tounen nan tarif yo", "Chèche yon pwojè oswa yon sèvis", "Tout kategori yo", "Lòt kategori yo", "Pa gen rezilta nan seleksyon sa a.", "Efase rechèch la", "Gade pwojè a", "Gade videyo a"],
  pt: ["Galeria de projetos", "Voltar aos preços", "Pesquisar um projeto ou serviço", "Todas as categorias", "Outras categorias", "Sem resultados nesta seleção.", "Limpar pesquisa", "Ver projeto", "Ver vídeo"],
  it: ["Galleria dei progetti", "Torna ai prezzi", "Cerca un progetto o un servizio", "Tutte le categorie", "Altre categorie", "Nessun risultato in questa selezione.", "Cancella ricerca", "Vedi progetto", "Guarda il video"],
  de: ["Projektgalerie", "Zurück zu den Preisen", "Projekt oder Dienstleistung suchen", "Alle Kategorien", "Weitere Kategorien", "Keine Ergebnisse in dieser Auswahl.", "Suche löschen", "Projekt ansehen", "Video ansehen"],
  ar: ["معرض الأعمال", "العودة إلى الأسعار", "ابحث عن مشروع أو خدمة", "كل الفئات", "فئات أخرى", "لا توجد نتائج في هذا الاختيار.", "مسح البحث", "عرض المشروع", "مشاهدة الفيديو"],
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent-text)]"
const surface = "rounded-[var(--r-lg)] border border-[var(--ds-border)] bg-[var(--ds-bg-card)]"

function Poster({ work, compact = false }: { work: GalleryWork; compact?: boolean }) {
  const [failure, setFailure] = useState(0)
  const videoFallback = !work.img && work.videoId
  const src = failure && videoFallback ? ytThumb(videoFallback, "hq") : workPoster(work)
  return (
    <div className="relative grid aspect-[8/5] place-items-center overflow-hidden bg-[var(--ds-bg-sec)]">
      {src && failure < (videoFallback ? 2 : 1)
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailure(n => n + 1)} className="block h-full min-h-0 w-full object-contain" />
        : <ImageIcon size={compact ? 16 : 30} aria-hidden="true" className="text-[var(--ds-text-sec)]" />}
      {work.videoId && !compact && <span className="absolute end-2 bottom-2 grid size-9 place-items-center rounded-full bg-[var(--ds-bg-card)]"><Play size={16} aria-hidden="true" /></span>}
    </div>
  )
}

export default function PricingGallery() {
  const { lang, t } = useSettings()
  const [title, back, search, all, other, empty, clear, project, video] = COPY[lang]
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState("")
  const heading = useRef<HTMLHeadingElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const selected = galleryCategories.find(item => String(item.id) === params.get("service"))
  const label = (item: { id: number; name: string }) => t.pricing.services[item.id]?.name ?? item.name
  const scope = selected?.works ?? galleryWorks
  const term = gallerySearchKey(query)
  const categoryNames = new Map<string, string[]>()
  for (const item of galleryCategories) {
    for (const work of item.works) {
      categoryNames.set(work.key, [...(categoryNames.get(work.key) ?? []), label(item), item.name])
    }
  }
  const visible = scope.filter(work => gallerySearchKey(
    [work.title, work.client, work.category, ...(categoryNames.get(work.key) ?? []), work.desc].join(" "),
  ).includes(term))
  const suggestions = [...new Set([
    ...(selected ? [label(selected)] : galleryCategories.map(label)),
    ...scope.flatMap(work => [work.client, work.title, work.category]),
  ])].filter(value => gallerySearchKey(value).includes(term)).slice(0, 12)

  useEffect(() => {
    applyPageMeta({ title: `${title} · INOV Digital Services`, description: search, lang, type: "website" })
  }, [title, search, lang])
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])

  function select(value: string, focusHeading = false) {
    if (focusHeading) setQuery("")
    setParams(value ? { service: value } : {})
    if (focusHeading) heading.current?.focus()
  }

  return (
    <section className="bg-[var(--ds-bg-sec)] px-[var(--section-px)] py-9 text-[var(--ds-text)] sm:py-14">
      <div className="mx-auto max-w-6xl">
        <Link to="/#pricing" className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-bold text-[var(--ds-accent-text)] ${focus}`}><ArrowLeft size={17} aria-hidden="true" />{back}</Link>
        <p className="mt-4 text-sm font-bold text-[var(--ds-accent-text)]">{selected ? title : "Portfolio · INOV"}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 break-words font-space text-4xl font-bold tracking-tight sm:text-6xl">{selected ? label(selected) : title}</h1>

        <div className={`my-7 grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] ${surface}`}>
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
            {search}
            <span className="relative">
              <Search size={18} className="pointer-events-none absolute start-3 top-3.5 text-[var(--ds-text-sec)]" aria-hidden="true" />
              <input ref={input} type="search" list="gallery-suggestions" value={query} onChange={e => setQuery(e.target.value)}
                className={`min-h-11 w-full rounded-lg border border-[var(--ds-border-strong)] bg-[var(--ds-bg)] py-2 pe-3 ps-10 text-base ${focus}`} />
              <datalist id="gallery-suggestions">{suggestions.map(value => <option key={value} value={value} />)}</datalist>
            </span>
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
            {all}
            <select value={selected?.id ?? ""} onChange={e => select(e.target.value)}
              className={`min-h-11 w-full rounded-lg border border-[var(--ds-border-strong)] bg-[var(--ds-bg)] px-3 text-sm ${focus}`}>
              <option value="">{all}</option>
              {galleryCategories.map(item => <option key={item.id} value={item.id}>{label(item)}</option>)}
            </select>
          </label>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <div className="min-w-0">
            <p className="mb-3 text-sm tabular-nums text-[var(--ds-text-sec)]" aria-live="polite">{visible.length} / {scope.length}</p>
            {visible.length ? <div className="grid gap-4 sm:grid-cols-2">
              {visible.map(work => <article key={work.key} className={`min-w-0 overflow-hidden ${surface}`}>
                <Poster work={work} />
                <div className="p-4">
                  <p className="text-sm font-semibold text-[var(--ds-accent-text)]">{work.client}</p>
                  <h2 className="my-1 break-words text-lg font-bold">{work.title}</h2>
                  <div className="flex flex-wrap gap-x-4">
                    <Link to={`/portfolio/${work.albumId}`} className={`inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-semibold underline ${focus}`} aria-label={`${project} : ${work.client} — ${work.title}`}>
                      {project}<ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                    {work.videoId && <a href={`https://www.youtube.com/watch?v=${work.videoId}`} target="_blank" rel="noreferrer"
                      className={`inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-semibold underline ${focus}`} aria-label={`${video} : ${work.title}`}><Play size={14} aria-hidden="true" />{video}</a>}
                  </div>
                </div>
              </article>)}
            </div> : <div className={`p-6 ${surface}`}>
              <p>{empty}</p>
              <button type="button" onClick={() => { setQuery(""); input.current?.focus() }} className={`mt-2 min-h-11 rounded-md text-sm font-bold text-[var(--ds-accent-text)] underline ${focus}`}>{clear}</button>
            </div>}
          </div>

          <aside aria-labelledby="gallery-categories" className={`p-3 ${surface}`}>
            <h2 id="gallery-categories" className="px-2 pb-2 text-base font-bold">{selected ? other : all}</h2>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {galleryCategories.filter(item => item.id !== selected?.id).map(item => <li key={item.id} className="min-w-0">
                <button type="button" onClick={() => select(String(item.id), true)}
                  className={`flex min-h-12 w-full min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-start text-sm font-semibold hover:bg-[var(--ds-bg-sec)] ${focus}`}>
                  <span className="w-12 shrink-0 overflow-hidden rounded-md"><Poster key={item.works[0].key} work={item.works[0]} compact /></span>
                  <span className="min-w-0 flex-1 break-words">{label(item)}</span>
                  <span className="text-xs tabular-nums text-[var(--ds-text-sec)]">{item.works.length}</span>
                </button>
              </li>)}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}
