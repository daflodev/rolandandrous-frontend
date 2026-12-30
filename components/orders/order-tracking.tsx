"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ordersApi, getSavedTrackingOrder } from "@/lib/api/orders.api"
import { RESTAURANT_SLUG } from "@/lib/api/client"
import { storefrontService } from "@/services/storefrontService"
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

const progressStatuses: PublicOrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "on_the_way",
  "delivered",
]

function OrderProgress({ status }: { status: PublicOrderStatus }) {
  const index =
    status === "awaiting_confirmation"
      ? 0
      : status === "served" || status === "completed"
        ? progressStatuses.length - 1
        : progressStatuses.indexOf(status)
  const progress = index < 0 ? 0 : index / (progressStatuses.length - 1)

  return (
    <div className="py-2">
      <div className="relative h-1 overflow-hidden rounded-full bg-[#212126]">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className="absolute inset-0 origin-left bg-[#A83232]"
        />
      </div>
      <div className="mt-3 grid grid-cols-5 gap-1">
        {progressStatuses.map((step, stepIndex) => (
          <div key={step} className="text-center">
            <span
              className={`mx-auto block h-2 w-2 rounded-full ${
                stepIndex <= index ? "bg-[#A83232]" : "bg-[#2D2D33]"
              }`}
            />
            <span className="mt-1 block text-[9px] uppercase leading-tight tracking-[0.08em] text-[#9E9890]">
              {statusLabels[step]}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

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
        const orderStatus = await storefrontService.getOrderStatus(
          RESTAURANT_SLUG,
          selectedOrderId,
        )
        if (!active) return
        setSelectedOrder((current) =>
          current?.id === orderStatus.id
            ? {
                ...current,
                status: orderStatus.status,
                paymentStatus: orderStatus.isPaid ? "PAID" : "PENDING",
              }
            : current,
        )
        setEmailError("")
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
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D87F7F] sm:text-xs">
          Roland and Rou&apos;s
        </p>
        <h1 className="font-display text-4xl font-bold uppercase leading-[0.94] tracking-tight text-[#ECE8E1] sm:text-5xl">
          Seguimiento de pedidos
        </h1>
      </header>

      <section className="space-y-5 rounded-sm border border-[#2D2D33] bg-[#19191D] p-5">
        {trackingToken ? (
          <div aria-live="polite" className="space-y-3">
            {trackingLoading && !displayedOrder && (
              <p className="text-sm text-[#9E9890]">Consultando el estado del pedido...</p>
            )}
            {trackingError && (
              <p role="alert" className="text-sm text-[#D87F7F]">
                {trackingError}
              </p>
            )}
            {displayedOrder && (
              <>
                <h2 className="font-display text-2xl uppercase text-[#ECE8E1]">
                  Pedido #{displayedOrder.orderNumber}
                </h2>
                <p className="text-sm text-[#9E9890]">
                  Estado: {statusLabels[displayedOrder.status]}
                </p>
                <p className="text-sm text-[#9E9890]">
                  Pago:{" "}
                  {displayedOrder.paymentMethod
                    ? paymentMethodLabels[displayedOrder.paymentMethod] ??
                      displayedOrder.paymentMethod
                    : "Pendiente"}{" "}
                  · {displayedOrder.isPaid ? "Pagado" : "Pendiente"}
                </p>
                <OrderProgress status={displayedOrder.status} />
                <div className="space-y-2 border-t border-[#2D2D33] pt-3">
                  {displayedOrder.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4 text-sm">
                      <span className="text-[#9E9890]">
                        {item.quantity} × {item.name}
                      </span>
                      <span>{currency.format(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#9E9890]">Subtotal</span>
                  <span>{currency.format(displayedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between border-t border-[#2D2D33] pt-3 font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums text-[#D87F7F]">
                    {currency.format(displayedOrder.totalAmount)}
                  </span>
                </div>
                <p className="text-xs text-[#9E9890]">
                  El estado se actualiza automáticamente cada 15 segundos.
                </p>
              </>
            )}
          </div>
        ) : (
          <p className="text-sm text-[#9E9890]">
            Abre el enlace privado de seguimiento de tu pedido o busca pedidos recientes por correo.
          </p>
        )}

        {displayedSummary && !displayedOrder && (
          <div aria-live="polite" className="space-y-3 border-t border-[#2D2D33] pt-4">
            <h2 className="font-display text-2xl uppercase text-[#ECE8E1]">
              Pedido #{displayedSummary.orderNumber}
            </h2>
            <p className="text-sm text-[#9E9890]">
              Estado: {statusLabels[displayedSummary.status]}
            </p>
            <p className="text-sm text-[#9E9890]">
              Pago:{" "}
              {displayedSummary.paymentMethod
                ? paymentMethodLabels[displayedSummary.paymentMethod] ??
                  displayedSummary.paymentMethod
                : "Pendiente"}{" "}
              · {displayedSummary.paymentStatus === "PAID" ? "Pagado" : "Pendiente"}
            </p>
            <OrderProgress status={displayedSummary.status} />
            <div className="space-y-2 border-t border-[#2D2D33] pt-3">
              {displayedSummary.items.map((item, index) => (
                <div
                  key={`${displayedSummary.id}-${index}`}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span className="text-[#9E9890]">
                    {item.quantity} × {item.name}
                  </span>
                  <span>{currency.format(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span className="tabular-nums text-[#D87F7F]">
                {currency.format(displayedSummary.totalAmount)}
              </span>
            </div>
            <p className="text-xs text-[#9E9890]">
              El estado se actualiza automáticamente cada 15 segundos.
            </p>
          </div>
        )}

        <div className="border-t border-[#2D2D33] pt-5">
          <h2 className="mb-3 font-display text-lg uppercase text-[#ECE8E1]">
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
              className="min-h-11 w-full rounded-sm border border-[#32323A] bg-[#212126] px-3 text-base text-[#ECE8E1] outline-none focus:border-[rgba(168,50,50,0.60)]"
            />
            <Button
              type="submit"
              disabled={emailLoading}
              className="min-h-[44px] w-full border border-[#A83232] bg-[#A83232] text-[#ECE8E1] hover:bg-[#922B2B] sm:w-auto"
            >
              {emailLoading ? "Buscando..." : "Buscar"}
            </Button>
          </form>
          {emailError && (
            <p role="alert" className="mt-3 text-sm text-[#D87F7F]">
              {emailError}
            </p>
          )}
          {emailSearched && emailResults.length === 0 && !emailError && (
            <p className="mt-3 text-sm text-[#9E9890]">
              No hay pedidos recientes asociados a ese correo.
            </p>
          )}
          {emailResults.length > 0 && (
            <ul className="mt-4 space-y-3">
              {emailResults.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-col justify-between gap-3 rounded-sm border border-[#2D2D33] bg-[#212126] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium text-[#ECE8E1]">
                      Pedido #{order.orderNumber}
                    </p>
                    <p className="text-sm text-[#9E9890]">
                      {statusLabels[order.status]} · {currency.format(order.totalAmount)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={selectedOrderId === order.id}
                    className="min-h-[44px] border-[#32323A] bg-transparent text-[#ECE8E1] hover:bg-[#212126]"
                    onClick={() => {
                      setSelectedOrderId(order.id)
                      setSelectedOrder(order)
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
          <Link href="/menu" className="inline-flex min-h-[44px] items-center text-sm text-[#D87F7F]">
            Volver al menú
          </Link>
        </div>
      </section>
    </div>
  )
}
