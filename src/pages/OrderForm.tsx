import { useEffect } from "react"
import { useSettings } from "../context/AppSettings"
import { applyPageMeta } from "../lib/seo"
import { track } from "../lib/analytics"
import OrderFormEngine from "../components/orderform/OrderFormEngine"
import type { PricingService } from "../data/services"

export default function OrderForm({ service, param }: { service: PricingService; param: string }) {
  const { lang } = useSettings()
  useEffect(() => {
    applyPageMeta({ title: `${service.name}, INOV Digital Services`, description: service.advantage, lang, type: "website" })
    track("view_brief", { service: param, engine: "v2" })
  }, [lang, param, service])
  return <OrderFormEngine key={service.id} service={service} param={param} />
}
