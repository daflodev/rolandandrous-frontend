"use client"

import { useState } from "react"
import { Clock3, Phone, RefreshCw, Search, Truck, Utensils } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useAdminOrders } from "@/hooks/use-admin-orders"
import { useAdminSettings } from "@/hooks/use-admin-settings"
import { useDebounce } from "@/hooks/use-debounce"
import { ThermalTicketStation } from "@/components/admin/orders/thermal-ticket-station"
import { getOrderFulfillmentLabel } from "@/lib/order-utils"
import type { Order, OrderStatus } from "@/types/order"

const columns: Array<{ status: OrderStatus; title: string }> = [
  { status: "PENDING", title: "Pendientes" },
  { status: "PREPARING", title: "En preparación" },
  { status: "READY", title: "Listos" },
  { status: "COMPLETED", title: "Completados" },
  { status: "CANCELLED", title: "Cancelados" },
]

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

const statusColor: Record<OrderStatus, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  PREPARING: "border-sky-200 bg-sky-50 text-sky-700",
  READY: "border-emerald-200 bg-emerald-50 text-emerald-700",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-700",
}

export function OrdersKanban() {
  const { orders, loading, error, busyIds, refresh, updateStatus } =
    useAdminOrders()
  const { settings } = useAdminSettings()
  const [statusErrors, setStatusErrors] = useState<Record<string, string>>({})
  const [searchTerm, setSearchTerm] = useState("")
  const [ticketOrder, setTicketOrder] = useState<Order | null>(null)
  const debouncedSearch = useDebounce(searchTerm, 350).trim().toLocaleLowerCase("es")
  const filteredOrders = orders.filter((order) =>
    `${order.id} ${order.customerName ?? ""} ${order.customerPhone ?? ""}`
      .toLocaleLowerCase("es")
      .includes(debouncedSearch),
  )

  async function changeStatus(orderId: string, status: OrderStatus) {
    setStatusErrors((current) => ({ ...current, [orderId]: "" }))
    try {
      const updatedOrder = await updateStatus(orderId, status)
      if (status === "PREPARING") setTicketOrder(updatedOrder)
    } catch (cause) {
      setStatusErrors((current) => ({
        ...current,
        [orderId]:
          cause instanceof Error ? cause.message : "No se pudo actualizar el estado.",
      }))
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-rose-700">
            Operación del restaurante
          </p>
          <h1 className="mt-2 font-serif text-3xl text-zinc-900">Pedidos</h1>
          <p className="mt-2 text-stone-600">
            Consulta los pedidos y actualiza su estado de preparación.
          </p>
        </div>
        <label className="relative block sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
          <Input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar pedido o cliente..."
            aria-label="Buscar pedidos por código, cliente o teléfono"
            className="min-h-[44px] border-stone-200 bg-stone-100 pl-10 text-base"
          />
        </label>
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px] border-stone-200 bg-transparent"
          disabled={loading}
          onClick={() => void refresh()}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {loading ? "Actualizando..." : "Actualizar"}
        </Button>
      </header>

      {error && (
        <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Cargando pedidos">
          {columns.map((column) => (
            <section key={column.status} className="space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-8 rounded-full" />
              </div>
              {[0, 1].map((index) => (
                <Card key={index} className="border-stone-200 bg-white">
                  <CardHeader className="space-y-3 p-4">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </CardHeader>
                  <CardContent className="space-y-3 p-4 pt-0">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </section>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-4">
          {columns.map((column) => {
            const columnOrders = filteredOrders.filter(
              (order) => order.status === column.status,
            )
            return (
              <section key={column.status} className="min-w-0 space-y-3">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h2 className="font-serif text-lg text-zinc-900">{column.title}</h2>
                  <Badge className="border-stone-200 bg-white text-stone-600">
                    {columnOrders.length}
                  </Badge>
                </div>
                {columnOrders.map((order) => (
                  <Card key={order.id} className="border-stone-200 bg-white">
                    <CardHeader className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <CardTitle className="truncate text-sm font-medium text-zinc-900">
                            Pedido #{order.id.slice(0, 8)}
                          </CardTitle>
                          <p className="mt-1 flex items-center gap-1 text-xs text-stone-600">
                            <Clock3 className="h-3 w-3" />
                            {new Date(order.createdAt).toLocaleString("es-CO", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </p>
                        </div>
                        <Badge className={statusColor[order.status]}>
                          {column.title}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 p-4 pt-0">
                      <div>
                        <p className="font-medium text-stone-600">
                          {order.customerName || "Cliente"}
                        </p>
                        {order.customerPhone && (
                          <a
                            href={`tel:${encodeURIComponent(order.customerPhone)}`}
                            className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-sm text-stone-600 hover:text-rose-700"
                          >
                            <Phone className="h-4 w-4" />
                            {order.customerPhone}
                          </a>
                        )}
                      </div>

                      <div className="space-y-1 border-y border-stone-200 py-3">
                        {order.items.map((item) => (
                          <p
                            key={item.id}
                            className="flex justify-between gap-2 text-sm text-stone-600"
                          >
                            <span className="min-w-0 truncate">
                              {item.quantity} × {item.menuItem?.name ?? "Producto retirado"}
                            </span>
                            <span className="shrink-0">
                              {currency.format(item.price * item.quantity)}
                            </span>
                          </p>
                        ))}
                        {order.items.some(
                          (item) =>
                            item.modifiers &&
                            (item.modifiers.removed.length > 0 ||
                              item.modifiers.sauces.length > 0 ||
                              item.modifiers.addons.length > 0 ||
                              item.notes),
                        ) && (
                          <div className="space-y-1 pt-2 text-xs text-stone-600">
                            {order.items.map((item) => (
                              <div key={`mods-${item.id}`}>
                                {item.modifiers?.removed.map((name) => (
                                  <p key={`removed-${item.id}-${name}`} className="text-rose-700">
                                    SIN {name}
                                  </p>
                                ))}
                                {item.modifiers?.sauces.length ? (
                                  <p>Salsas: {item.modifiers.sauces.join(", ")}</p>
                                ) : null}
                                {item.modifiers?.addons.length ? (
                                  <p className="text-emerald-700">
                                    Extras: {item.modifiers.addons.map((addon) => addon.name).join(", ")}
                                  </p>
                                ) : null}
                                {item.notes && <p>Nota: {item.notes}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 text-sm">
                        <p className="flex items-center gap-2 text-stone-600">
                          {order.deliveryType === "DELIVERY" ? (
                            <Truck className="h-4 w-4 text-rose-700" />
                          ) : (
                            <Utensils className="h-4 w-4 text-rose-700" />
                          )}
                          {getOrderFulfillmentLabel(order)}
                        </p>
                        {order.deliveryAddress && (
                          <p className="text-xs leading-relaxed text-stone-600">
                            {order.deliveryAddress}
                          </p>
                        )}
                        {order.deliveryType === "DELIVERY" && (
                          <p className="flex justify-between text-xs text-stone-600">
                            <span>
                              {order.deliveryDistanceKm?.toFixed(2) ?? "—"} km
                            </span>
                            <span>
                              Domicilio {currency.format(Number(order.deliveryFee))}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <span className="font-serif text-lg text-rose-700">
                          {currency.format(order.total)}
                        </span>
                        <select
                          aria-label={`Cambiar estado del pedido ${order.id}`}
                          className="min-h-[44px] min-w-32 rounded-md border border-stone-200 bg-[#FAF9F6] px-2 text-sm text-zinc-900 outline-none focus:border-rose-500/50"
                          value={order.status}
                          disabled={busyIds.includes(order.id)}
                          onChange={(event) => {
                            const status = columns.find(
                              (option) => option.status === event.target.value,
                            )?.status
                            if (status) void changeStatus(order.id, status)
                          }}
                        >
                          {columns.map((option) => (
                            <option key={option.status} value={option.status}>
                              {option.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      {statusErrors[order.id] && (
                        <p role="alert" className="text-xs text-rose-700">
                          {statusErrors[order.id]}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
                {columnOrders.length === 0 && (
                  <p className="rounded-lg border border-dashed border-stone-200 p-4 text-center text-sm text-stone-500">
                    Sin pedidos.
                  </p>
                )}
              </section>
            )
          })}
        </div>
      )}
      <ThermalTicketStation
        order={ticketOrder}
        open={Boolean(ticketOrder)}
        onOpenChange={(open) => {
          if (!open) setTicketOrder(null)
        }}
        autoPrint={settings?.storeConfig?.autoPrintTickets ?? false}
      />
    </div>
  )
}
