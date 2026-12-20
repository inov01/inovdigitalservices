import { useEffect, useState } from "react"
import { useSiteImage } from "./SiteContentProvider"
import { useSettings } from "../context/AppSettings"

export function LoadingLogo({ compact = false }: { compact?: boolean }) {
  const logo = useSiteImage("logoDark")
  const [loaded, setLoaded] = useState<string>()
  const [failed, setFailed] = useState<string>()

  return (
    <span className={`inov-loading-logo${compact ? " inov-loading-logo--compact" : ""}`} aria-hidden="true">
      <span className="inov-loading-logo__depth">
        {failed === logo ? <span className="font-space font-bold tracking-wider text-white">INOV</span> : (
          <>
            <img src={logo} alt="" className="block size-full object-contain" onLoad={() => setLoaded(logo)} onError={() => setFailed(logo)} />
            {loaded === logo && <span className="inov-loading-logo__gloss" style={{ maskImage: `url(${JSON.stringify(logo)})` }} />}
          </>
        )}
      </span>
    </span>
  )
}

export default function Loader({ brief = false }: { brief?: boolean }) {
  const { t } = useSettings()
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setShow(true), 180)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className={`dark grid place-items-center bg-[var(--ds-bg-sec)] ${brief ? "min-h-[75vh]" : "min-h-[60vh]"}`}>
      <div role="status" className="text-center">
        {show && <>
          <LoadingLogo />
          <p className="mt-5 text-sm font-medium text-[var(--ds-text-sec)]">{t.loader.loading}</p>
        </>}
      </div>
    </div>
  )
}
