import { lazy, Suspense } from "react"
import { useParams } from "react-router"
import { resolveService } from "../lib/orderForm"
import BriefLoading from "../components/orderform/BriefLoading"

const Brief = lazy(() => import("./Brief"))
const OrderForm = lazy(() => import("./OrderForm"))

// New guided engine for logo, flyers, video, motion and any barème service id;
// the earlier brief pages keep serving the remaining legacy slugs.
export default function BriefRouter() {
  const { service = "" } = useParams()
  const target = resolveService(service)
  return <Suspense fallback={target ? <BriefLoading /> : null}>{target ? <OrderForm service={target} param={service} /> : <Brief />}</Suspense>
}
