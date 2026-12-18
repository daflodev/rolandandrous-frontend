import { ClientFooter } from "@/components/client-footer"
import { ClientHeader } from "@/components/client-header"
import { OrderTracking } from "@/components/orders/order-tracking"

export default function OrderTrackingPage() {
  return (
    <div className="min-h-screen">
      <ClientHeader />
      <main>
        <OrderTracking />
      </main>
      <ClientFooter />
    </div>
  )
}
