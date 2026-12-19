import { useState } from "react"
import { useSettings } from "../../context/AppSettings"
import { SITE_IMAGE_DEFAULTS } from "../../data/siteImages"
import { useSiteImage } from "../SiteContentProvider"

// Traced against the 937 × 316 transparent INOV wordmark, not its bounding box.
const OUTLINES = [
  { path: "M6 60H46C60 60 69 77 68 96L62 255H24C8 254 0 232 0 211Z", delay: "-0.3s", stroke: "#ffe1b5" },
  { path: "M117 60H164Q190 60 209 92L259 186L265 60H298Q319 60 319 91L310 255H258Q237 255 225 232L169 131L164 253H126Q109 253 110 232Z", delay: "-0.65s", stroke: "#ffe1b5" },
  { path: "M428 30L479 81Q490 95 482 111L461 132L426 97C389 178 428 283 544 315C449 326 360 260 363 153C361 101 387 57 428 30Z", delay: "-1s", stroke: "#ffae66" },
  { path: "M502 2C591 -15 682 53 682 155C683 212 655 260 618 286L565 235Q551 220 564 203L584 184L620 219C660 133 597 20 502 2Z", delay: "-1.4s", stroke: "#ffae66" },
  { path: "M701 60H749Q763 60 768 76L807 204L869 69Q875 60 887 60H937L854 224Q839 255 810 255H783Q769 255 763 239Z", delay: "-1.8s", stroke: "#ffe1b5" },
]

export default function BriefLoading() {
  const { t } = useSettings()
  const logo = useSiteImage("logoDark")
  const [failedSrc, setFailedSrc] = useState<string>()

  return (
    <div className="dark grid min-h-[75vh] place-items-center bg-[var(--ds-bg-sec)]" role="status">
      <span className="sr-only">{t.loader.loading}</span>
      <div className="relative grid aspect-[937/316] w-[clamp(8rem,30vw,12rem)] place-items-center" aria-hidden="true">
        {failedSrc === logo ? <span className="text-3xl font-bold text-[var(--ds-text)]">INOV</span> : (
          <>
            <img src={logo} alt="" onError={() => setFailedSrc(logo)} className="block size-full object-contain" />
            {logo === SITE_IMAGE_DEFAULTS.logoDark && (
              <svg viewBox="0 0 937 316" fill="none" className="pointer-events-none absolute inset-0 size-full overflow-visible motion-reduce:hidden">
                {OUTLINES.map(({ path, delay, stroke }) => (
                  <path key={path} d={path} stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"
                    pathLength="100" strokeDasharray="9 91" style={{ animationDelay: delay }}
                    className="motion-safe:animate-[brief-logo-trace_2.4s_linear_infinite] drop-shadow-[0_0_3px_#ff702d]" />
                ))}
              </svg>
            )}
          </>
        )}
      </div>
    </div>
  )
}
