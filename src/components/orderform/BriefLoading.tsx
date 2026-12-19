import { useSettings } from "../../context/AppSettings"
import { useSiteImage } from "../SiteContentProvider"

export default function BriefLoading() {
  const { t } = useSettings()
  const logo = useSiteImage("logoDark")

  return (
    <div className="dark grid min-h-[75vh] place-items-center bg-[var(--ds-bg-sec)]" role="status">
      <span className="sr-only">{t.loader.loading}</span>
      <div className="relative grid size-37 place-items-center rounded-full bg-[var(--ds-bg-card)]" aria-hidden="true">
        <span className="absolute inset-0 rounded-full border border-[var(--ds-border)]" />
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-[var(--ds-accent)] motion-safe:animate-spin" />
        <img src={logo} alt="" className="block max-h-15 w-23 object-contain" />
      </div>
    </div>
  )
}
