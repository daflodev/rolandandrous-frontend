"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { ordersApi, getSavedTrackingOrder } from "@/lib/api/orders.api"
import type {
  PublicOrderLookupResult,
  PublicOrderStatus,
  PublicOrderSummary,
  PublicTrackedOrder,
} from "@/types/order"
import { Button } from "@/components/ui/button"

const statusLabels: Record<PublicOrderStatus, string> = {
  pending: "Pendiente",
  awaiting_confirmation: "Esperando confirmación de pago",
  preparing: "En preparación",
  ready: "Listo",
  on_the_way: "En camino",
  served: "Servido",
  delivered: "Entregado",
  completed: "Completado",
  cancelled: "Cancelado",
}

const paymentMethodLabels: Record<string, string> = {
  CASH: "Efectivo",
  NEQUI: "Nequi",
  DAVIPLATA: "DaviPlata",
  TRANSFER: "Transferencia",
  CARD: "Tarjeta / datáfono",
  WOMPI_WIDGET: "Pago en línea",
  WOMPI_QR: "Wompi QR",
}

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

function messageFrom(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "No se pudo consultar la información del pedido."
}

export function OrderTracking() {
  const [trackingToken, setTrackingToken] = useState("")
  const [trackedOrder, setTrackedOrder] = useState<PublicTrackedOrder | null>(null)
  const [trackingError, setTrackingError] = useState("")
  const [trackingLoading, setTrackingLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [emailResults, setEmailResults] = useState<PublicOrderLookupResult[]>([])
  const [emailSearched, setEmailSearched] = useState(false)
  const [emailError, setEmailError] = useState("")
  const [emailLoading, setEmailLoading] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState("")
  const [selectedOrder, setSelectedOrder] = useState<PublicOrderSummary | null>(null)

  useEffect(() => {
    const savedOrder = getSavedTrackingOrder()
    const queryToken = new URLSearchParams(window.location.search).get("trackingToken")
    setTrackingToken(queryToken || savedOrder?.trackingToken || "")
  }, [])

  useEffect(() => {
    if (!trackingToken) return
    let active = true
    let timeout: ReturnType<typeof setTimeout>

    async function refreshOrder() {
      setTrackingLoading(true)
      try {
        const order = await ordersApi.trackByToken(trackingToken)
        if (!active) return
        setTrackedOrder(order)
        setTrackingError("")
      } catch (error) {
        if (!active) return
        setTrackingError(messageFrom(error))
      } finally {
        if (active) {
          setTrackingLoading(false)
          timeout = setTimeout(() => void refreshOrder(), 15000)
        }
      }
    }

    void refreshOrder()
    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [trackingToken])

  useEffect(() => {
    if (!selectedOrderId) return
    let active = true
    let timeout: ReturnType<typeof setTimeout>

    async function refreshSelectedOrder() {
      try {
        const orders = await ordersApi.trackByIds(undefined, [selectedOrderId])
        if (!active) return
        setSelectedOrder(orders[0] ?? null)
        setEmailError(
          orders.length === 0 ? "No se encontró el pedido seleccionado." : "",
        )
      } catch (error) {
        if (active) setEmailError(messageFrom(error))
      } finally {
        if (active) {
          timeout = setTimeout(() => void refreshSelectedOrder(), 15000)
        }
      }
    }

    void refreshSelectedOrder()
    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [selectedOrderId])

  async function searchByEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setEmailError("")
    setEmailResults([])
    setEmailSearched(false)
    setSelectedOrderId("")
    setSelectedOrder(null)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Ingresa un correo electrónico válido.")
      return
    }

    setEmailLoading(true)
    try {
      const results = await ordersApi.lookupByEmail(email.trim())
      setEmailResults(results)
      setEmailSearched(true)
    } catch (error) {
      setEmailError(messageFrom(error))
    } finally {
      setEmailLoading(false)
    }
  }

  const displayedOrder = trackedOrder
  const displayedSummary = selectedOrder

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <header className="mb-7 text-center sm:mb-10">
        <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-rose-700 sm:text-xs">
          Roland and Rou&apos;s
        </p>
        <h1 className="font-serif text-4xl font-medium tracking-tight text-zinc-900 sm:text-5xl">
          Seguimiento de pedidos
        </h1>
      </header>

      <section className="space-y-5 rounded-xl border border-[#E7E5E0] bg-white p-5 shadow-sm">
        {trackingToken ? (
          <div aria-live="polite" className="space-y-3">
            {trackingLoading && !displayedOrder && (
              <p className="text-sm text-stone-600">Consultando el estado del pedido...</p>
            )}
            {trackingError && (
              <p role="alert" className="text-sm text-rose-700">
                {trackingError}
              </p>
            )}
            {displayedOrder && (
              <>
                <h2 className="font-serif text-2xl text-zinc-900">
                  Pedido #{displayedOrder.orderNumber}
                </h2>
                <p className="text-sm text-stone-600">
                  Estado: {statusLabels[displayedOrder.status]}
                </p>
                <p className="text-sm text-stone-600">
                  Pago:{" "}
                  {displayedOrder.paymentMethod
                    ? paymentMethodLabels[displayedOrder.paymentMethod] ??
                      displayedOrder.paymentMethod
                    : "Pendiente"}{" "}
                  · {displayedOrder.isPaid ? "Pagado" : "Pendiente"}
                </p>
                <div className="space-y-2 border-t border-[#E7E5E0] pt-3">
                  {displayedOrder.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4 text-sm">
                      <span className="text-stone-600">
                        {item.quantity} × {item.name}
                      </span>
                      <span>{currency.format(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-600">Subtotal</span>
                  <span>{currency.format(displayedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-3 font-semibold">
                  <span>Total</span>
                  <span className="text-rose-700">
                    {currency.format(displayedOrder.totalAmount)}
                  </span>
                </div>
                <p className="text-xs text-stone-600">
                  El estado se actualiza automáticamente cada 15 segundos.
                </p>
              </>
            )}
          </div>
        ) : (
          <p className="text-sm text-stone-600">
            Abre el enlace privado de seguimiento de tu pedido o busca pedidos recientes por correo.
          </p>
        )}

        {displayedSummary && !displayedOrder && (
          <div aria-live="polite" className="space-y-3 border-t border-[#E7E5E0] pt-4">
            <h2 className="font-serif text-2xl text-zinc-900">
              Pedido #{displayedSummary.orderNumber}
            </h2>
            <p className="text-sm text-stone-600">
              Estado: {statusLabels[displayedSummary.status]}
            </p>
            <p className="text-sm text-stone-600">
              Pago:{" "}
              {displayedSummary.paymentMethod
                ? paymentMethodLabels[displayedSummary.paymentMethod] ??
                  displayedSummary.paymentMethod
                : "Pendiente"}{" "}
              · {displayedSummary.paymentStatus === "PAID" ? "Pagado" : "Pendiente"}
            </p>
            <div className="space-y-2 border-t border-[#E7E5E0] pt-3">
              {displayedSummary.items.map((item, index) => (
                <div
                  key={`${displayedSummary.id}-${index}`}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span className="text-stone-600">
                    {item.quantity} × {item.name}
                  </span>
                  <span>{currency.format(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span className="text-rose-700">
                {currency.format(displayedSummary.totalAmount)}
              </span>
            </div>
            <p className="text-xs text-stone-600">
              El estado se actualiza automáticamente cada 15 segundos.
            </p>
          </div>
        )}

        <div className="border-t border-[#E7E5E0] pt-5">
          <h2 className="mb-3 font-medium text-zinc-900">
            Buscar pedidos recientes por correo
          </h2>
          <form onSubmit={searchByEmail} className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="tracking-email">
              Correo electrónico
            </label>
            <input
              id="tracking-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tu@correo.com"
              className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
            />
            <Button
              type="submit"
              disabled={emailLoading}
              className="min-h-[44px] w-full sm:w-auto"
            >
              {emailLoading ? "Buscando..." : "Buscar"}
            </Button>
          </form>
          {emailError && (
            <p role="alert" className="mt-3 text-sm text-rose-700">
              {emailError}
            </p>
          )}
          {emailSearched && emailResults.length === 0 && !emailError && (
            <p className="mt-3 text-sm text-stone-600">
              No hay pedidos recientes asociados a ese correo.
            </p>
          )}
          {emailResults.length > 0 && (
            <ul className="mt-4 space-y-3">
              {emailResults.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#E7E5E0] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium text-zinc-900">
                      Pedido #{order.orderNumber}
                    </p>
                    <p className="text-sm text-stone-600">
                      {statusLabels[order.status]} · {currency.format(order.totalAmount)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={selectedOrderId === order.id}
                    className="min-h-[44px] border-stone-200 bg-transparent"
                    onClick={() => {
                      setSelectedOrderId(order.id)
                      setSelectedOrder(null)
                      setEmailError("")
                    }}
                  >
                    {selectedOrderId === order.id ? "Consultando..." : "Ver estado"}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pt-1 text-center">
          <Link href="/menu" className="text-sm text-rose-700">
            Volver al menú
          </Link>
        </div>
      </section>
    </div>
  )
}
