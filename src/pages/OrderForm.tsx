import { useEffect } from "react"
import { useSearchParams } from "react-router"
import { useSettings } from "../context/AppSettings"
import { applyPageMeta } from "../lib/seo"
import { track } from "../lib/analytics"
import OrderFormEngine from "../components/orderform/OrderFormEngine"
import QuickQuote from "../components/orderform/QuickQuote"
import { hasQuickQuote } from "../lib/orderForm"
import type { PricingService } from "../data/services"

export default function OrderForm({ service, param }: { service: PricingService; param: string }) {
  const { lang } = useSettings()
  const [params] = useSearchParams()
  const quickAvailable = hasQuickQuote(service)
  const quick = quickAvailable && params.get("format") === "rapide"
  useEffect(() => {
    applyPageMeta({ title: `${service.name}, INOV Digital Services`, description: service.advantage, lang, type: "website" })
    track("view_brief", { service: param, engine: quick ? "quick" : "v2" })
  }, [lang, param, service, quick])
  return (
    <div className="dark text-[var(--ds-text)] [color-scheme:dark]">
      {quick
        ? <QuickQuote key={service.id} service={service} param={param} />
        : <OrderFormEngine key={service.id} service={service} param={param} quickAvailable={quickAvailable} />}
    </div>
  )
}
