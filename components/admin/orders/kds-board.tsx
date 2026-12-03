"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  BellRing,
  ChefHat,
  Clock3,
  ExternalLink,
  MapPin,
  Phone,
  Printer,
  RefreshCw,
  Volume2,
  VolumeX,
} from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { ThermalTicketStation } from "@/components/admin/orders/thermal-ticket-station"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { useKdsOrders } from "@/hooks/use-kds-orders"
import { adminApi } from "@/lib/api/admin.api"
import type { KdsOrder, Order, OrderStatus } from "@/types/order"

type KdsFilter = "ALL" | "PENDING" | "PREPARING" | "READY"

const statusPresentation: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "NUEVO",
    className: "border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1]",
  },
  PREPARING: {
    label: "EN PREPARACIÓN",
    className: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
  },
  READY: {
    label: "LISTO",
    className: "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]",
  },
  COMPLETED: {
    label: "COMPLETADO",
    className: "border-stone-200 bg-stone-100 text-stone-600",
  },
  CANCELLED: {
    label: "CANCELADO",
    className: "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]",
  },
}

const filters: Array<{ id: KdsFilter; label: string; hint?: string }> = [
  { id: "ALL", label: "Todas" },
  { id: "PENDING", label: "Nuevos", hint: "PENDING" },
  { id: "PREPARING", label: "En preparación", hint: "PREPARING" },
  { id: "READY", label: "Listos", hint: "READY" },
]

export function KdsBoard() {
  const { orders, loading, error, newOrderIds, refresh, dismissNewOrders } =
    useKdsOrders()
  const [now, setNow] = useState(Date.now())
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [busyIds, setBusyIds] = useState<string[]>([])
  const [actionError, setActionError] = useState("")
  const [selectedFilter, setSelectedFilter] = useState<KdsFilter>("ALL")
  const [ticketOrder, setTicketOrder] = useState<KdsOrder | null>(null)
  const previousNewIds = useRef<string[]>([])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const arrived = newOrderIds.filter(
      (id) => !previousNewIds.current.includes(id),
    )
    previousNewIds.current = newOrderIds
    if (arrived.length === 0 || !soundEnabled) return
    try {
      const audio = new AudioContext()
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = "sine"
      oscillator.frequency.value = 880
      gain.gain.value = 0.12
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.start()
      oscillator.stop(audio.currentTime + 0.25)
      oscillator.onended = () => void audio.close()
    } catch (cause) {
      console.error("No se pudo reproducir la alerta sonora.", cause)
    }
  }, [newOrderIds, soundEnabled])

  const orderCounts: Record<KdsFilter, number> = {
    ALL: orders.length,
    PENDING: orders.filter((order) => order.status === "PENDING").length,
    PREPARING: orders.filter((order) => order.status === "PREPARING").length,
    READY: orders.filter((order) => order.status === "READY").length,
  }
  const filteredOrders = useMemo(
    () =>
      selectedFilter === "ALL"
        ? orders
        : orders.filter((order) => order.status === selectedFilter),
    [orders, selectedFilter],
  )

  async function advanceOrder(order: KdsOrder) {
    const status: OrderStatus =
      order.status === "PENDING"
        ? "PREPARING"
        : order.status === "PREPARING"
          ? "READY"
          : "COMPLETED"
    setBusyIds((current) => [...new Set([...current, order.id])])
    setActionError("")
    try {
      await adminApi.updateOrderStatus(order.id, status)
      await refresh()
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : "No se pudo actualizar el pedido.",
      )
    } finally {
      setBusyIds((current) => current.filter((id) => id !== order.id))
    }
  }

  const activeCount = orders.length

  return (
    <main className="min-h-[calc(100dvh-2rem)] space-y-5 bg-[#FAF9F6] text-[#18181B]">
      <header className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-rose-700">
            <ChefHat className="h-4 w-4" />
            Monitor de preparación
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Cocina en vivo</h1>
          <p className="mt-2 text-sm text-stone-600">
            Actualización automática cada 5 segundos ·{" "}
            {activeCount === 1
              ? "1 orden activa"
              : `${activeCount} órdenes activas`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-[44px] border-[#E7E5E0] bg-white text-[#18181B]"
            onClick={() => setSoundEnabled((enabled) => !enabled)}
          >
            {soundEnabled ? (
              <Volume2 className="mr-2 h-4 w-4" />
            ) : (
              <VolumeX className="mr-2 h-4 w-4" />
            )}
            Alerta sonora {soundEnabled ? "activada" : "silenciada"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-[44px] border-[#E7E5E0] bg-white text-[#18181B]"
            disabled={loading}
            onClick={() => void refresh()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Actualizar
          </Button>
        </div>
      </header>

      {newOrderIds.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-3 text-lg font-semibold">
            <BellRing className="h-6 w-6 shrink-0" />
            {newOrderIds.length === 1
              ? "¡Nuevo pedido recibido!"
              : `¡${newOrderIds.length} pedidos nuevos!`}
          </p>
          <Button
            type="button"
            variant="outline"
            className="min-h-[44px] border-amber-200 bg-white text-amber-900"
            onClick={dismissNewOrders}
          >
            Entendido
          </Button>
        </div>
      )}

      {(error || actionError) && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-700"
        >
          {actionError || error}
        </p>
      )}

      <div
        role="tablist"
        aria-label="Filtrar pedidos por estado"
        className="no-scrollbar flex gap-2 overflow-x-auto py-1"
      >
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={selectedFilter === filter.id}
            onClick={() => setSelectedFilter(filter.id)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm font-semibold transition-colors ${
              selectedFilter === filter.id
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-[#E7E5E0] bg-white text-stone-600 hover:bg-stone-100"
            }`}
          >
            <span>{filter.label}</span>
            {filter.hint && (
              <span className="text-[10px] font-medium tracking-wide opacity-75">
                ({filter.hint})
              </span>
            )}
            <span
              className={`min-w-6 rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                selectedFilter === filter.id
                  ? "bg-white text-rose-700"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {orderCounts[filter.id]}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div
          className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3"
          aria-label="Cargando pedidos"
        >
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="space-y-4 rounded-2xl border border-[#E7E5E0] bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="h-7 w-32" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E7E5E0] bg-white px-6 py-16 text-center">
          <ChefHat className="mx-auto h-10 w-10 text-stone-500" />
          <p className="mt-4 font-serif text-2xl">Sin pedidos activos</p>
          <p className="mt-2 text-stone-600">
            Los nuevos pedidos aparecerán aquí automáticamente.
          </p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E7E5E0] bg-white px-6 py-12 text-center text-stone-600">
          No hay órdenes en este estado.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredOrders.map((order) => (
            <KdsOrderCard
              key={order.id}
              order={order}
              now={now}
              highlighted={newOrderIds.includes(order.id)}
              busy={busyIds.includes(order.id)}
              onAdvance={() => void advanceOrder(order)}
              onPrint={() => setTicketOrder(order)}
            />
          ))}
        </div>
      )}

      <ThermalTicketStation
        order={ticketOrder}
        open={Boolean(ticketOrder)}
        onOpenChange={(open) => {
          if (!open) setTicketOrder(null)
        }}
        autoPrint
        autoPrintMode="kitchen"
      />
    </main>
  )
}

function KdsOrderCard({
  order,
  now,
  highlighted,
  busy,
  onAdvance,
  onPrint,
}: {
  order: KdsOrder
  now: number
  highlighted: boolean
  busy: boolean
  onAdvance: () => void
  onPrint: () => void
}) {
  const elapsedSeconds = Math.max(
    0,
    Math.floor((now - new Date(order.createdAt).getTime()) / 1000),
  )
  const elapsedMinutes = Math.floor(elapsedSeconds / 60)
  const timerColor =
    elapsedMinutes > 15
      ? "border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48]"
      : "border-[#E7E5E0] bg-[#FAF9F6] text-[#18181B]"
  const presentation = statusPresentation[order.status]
  const actionLabel =
    order.status === "PENDING"
      ? "Iniciar preparación"
      : order.status === "PREPARING"
        ? "Marcar como listo"
        : "Entregado / Completar"
  const actionColor =
    order.status === "PENDING"
      ? "bg-[#E11D48] hover:bg-[#BE123C]"
      : order.status === "PREPARING"
        ? "bg-[#059669] hover:bg-[#047857]"
        : "bg-[#18181B] hover:bg-[#27272A]"
  const orderLabel =
    order.orderNumber ?? order.id.slice(0, 6).toUpperCase()

  return (
    <article
      className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm ${
        highlighted
          ? "border-amber-300 ring-1 ring-amber-100"
          : "border-[#E7E5E0]"
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-sans text-2xl font-extrabold tracking-tight tabular-nums text-[#18181B]">
              Orden #{orderLabel}
            </h2>
            <time
              dateTime={order.createdAt}
              className="text-sm font-medium text-stone-600"
            >
              {new Date(order.createdAt).toLocaleTimeString("es-CO", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
          </div>
          <Badge
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wide ${presentation.className}`}
          >
            {presentation.label}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 font-sans text-sm font-bold tabular-nums ${timerColor}`}
            aria-label={`Tiempo transcurrido ${elapsedMinutes} minutos`}
          >
            <Clock3 className="h-4 w-4" />
            {String(elapsedMinutes).padStart(2, "0")}:
            {String(elapsedSeconds % 60).padStart(2, "0")}
          </span>
          <Badge className="rounded-full border border-[#E7E5E0] bg-[#FAF9F6] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#18181B]">
            {order.deliveryType === "DELIVERY"
              ? "DOMICILIO"
              : "RECOGER EN LOCAL"}
          </Badge>
          {order.deliveryType === "DELIVERY" && (
            <DispatchDetails order={order} />
          )}
        </div>

        <div className="rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-[#18181B]">
              {order.customerName || "Cliente"}
            </span>
            {order.customerPhone && (
              <a
                href={`tel:${encodeURIComponent(order.customerPhone)}`}
                className="inline-flex items-center gap-1 text-stone-600 hover:text-rose-700"
              >
                <Phone className="h-3 w-3" />
                {order.customerPhone}
              </a>
            )}
          </div>
          {order.notes && (
            <p className="mt-1.5 rounded-md bg-[#FFFBEB] px-2 py-1.5 font-medium text-[#92400E]">
              Nota de entrega: {order.notes}
            </p>
          )}
        </div>
      </div>

      <ul className="divide-y divide-[#E7E5E0]">
        {order.items.map((item) => {
          const modifiers = item.modifiers
          return (
            <li key={item.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
              <p className="text-base font-bold leading-snug text-[#18181B]">
                {item.quantity}×{" "}
                {item.product?.name ?? item.menuItem?.name ?? "Producto"}
              </p>
              {modifiers?.removed.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {modifiers.removed.map((name) => (
                    <span
                      key={`removed-${item.id}-${name}`}
                      className="rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-2 py-1 text-[11px] font-bold uppercase text-[#BE123C]"
                    >
                      SIN {name}
                    </span>
                  ))}
                </div>
              ) : null}
              {modifiers?.sauces.length ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold tracking-wide text-[#0369A1]">
                    SALSAS:
                  </span>
                  {modifiers.sauces.map((name) => (
                    <span
                      key={`sauce-${item.id}-${name}`}
                      className="rounded-md border border-[#BAE6FD] bg-[#F0F9FF] px-2 py-1 text-[11px] font-semibold text-[#0369A1]"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              ) : null}
              {modifiers?.addons.length ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold tracking-wide text-[#047857]">
                    EXTRAS:
                  </span>
                  {modifiers.addons.map((addon) => (
                    <span
                      key={`addon-${item.id}-${addon.id}`}
                      className="rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-1 text-[11px] font-semibold text-[#047857]"
                    >
                      {addon.name}
                    </span>
                  ))}
                </div>
              ) : null}
              {item.notes && (
                <p className="rounded-r-md border-l-4 border-[#F59E0B] bg-[#FFFBEB] px-2.5 py-1.5 text-xs font-medium text-[#92400E]">
                  NOTA: {item.notes}
                </p>
              )}
            </li>
          )
        })}
      </ul>

      <div className="mt-auto flex items-center gap-2 border-t border-[#E7E5E0] pt-3">
        <Button
          type="button"
          variant="outline"
          aria-label={`Imprimir comanda de la orden ${orderLabel}`}
          className="min-h-[44px] shrink-0 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2.5 text-[#18181B] hover:bg-[#F3F1EC]"
          onClick={onPrint}
        >
          <Printer className="h-4 w-4" />
          <span className="sr-only">Imprimir comanda</span>
        </Button>
        <Button
          type="button"
          className={`min-h-[44px] flex-1 rounded-xl py-2.5 text-sm font-semibold text-white ${actionColor}`}
          disabled={busy}
          onClick={onAdvance}
        >
          {busy ? "Actualizando..." : actionLabel}
        </Button>
      </div>
    </article>
  )
}

function DispatchDetails({ order }: { order: Order }) {
  const mapUrl =
    typeof order.latitude === "number" && typeof order.longitude === "number"
    ? `https://www.google.com/maps?q=${order.latitude},${order.longitude}`
    : null

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="min-h-8 rounded-full border-[#E7E5E0] bg-white px-2.5 py-1 text-xs font-semibold text-[#18181B]"
        >
          <MapPin className="mr-1 h-3.5 w-3.5 text-rose-600" />
          Ver QR / Mapa
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        className="w-72 max-w-[calc(100vw-2rem)] rounded-xl border-[#E7E5E0] bg-white p-4 text-[#18181B] shadow-lg"
      >
        <div className="flex items-start gap-3">
          <QRCodeSVG value={order.id} size={88} level="M" />
          <div className="min-w-0 space-y-2 text-xs">
            <p className="font-semibold">QR de despacho</p>
            <p className="break-all text-stone-600">Orden #{order.id.slice(0, 6).toUpperCase()}</p>
            {order.deliveryAddress && (
              <p className="text-stone-600">{order.deliveryAddress}</p>
            )}
            {typeof order.latitude === "number" &&
            typeof order.longitude === "number" ? (
              <p className="tabular-nums text-stone-600">
                GPS: {order.latitude.toFixed(6)}, {order.longitude.toFixed(6)}
              </p>
            ) : null}
          </div>
        </div>
        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir ubicación en mapa
          </a>
        )}
      </PopoverContent>
    </Popover>
  )
}
