"use client"

import dynamic from "next/dynamic"
import { useRef, useState, type ReactNode } from "react"
import {
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Utensils,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useCart } from "@/hooks/use-cart"
import { useDeliveryQuote } from "@/hooks/use-delivery-quote"
import { ordersApi } from "@/lib/api/orders.api"
import type { DeliveryType } from "@/types/delivery"
import type { CreateOrderInput, Order } from "@/types/order"

const DeliveryMap = dynamic(() => import("@/components/checkout/delivery-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 items-center justify-center rounded-lg border border-stone-200 bg-[#FAF9F6] text-sm text-stone-600 sm:h-64">
      Cargando mapa...
    </div>
  ),
})

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

function normalizeCustomerPhone(phone: string): string | null {
  if (!phone.trim()) return null
  const digits = phone.replace(/\D/g, "")
  const localPhone =
    digits.length === 12 && digits.startsWith("57") ? digits.slice(2) : digits

  return /^3\d{9}$/.test(localPhone) ? localPhone : null
}

export function CartSheet({ children }: { children: ReactNode }) {
  const {
    items,
    itemCount,
    subtotal,
    customerPhone,
    setCustomerPhone,
    deliveryType,
    setDeliveryType,
    deliveryBlocked,
    notice,
    clearNotice,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart()
  const {
    coordinates,
    quote,
    loading: quoteLoading,
    error: quoteError,
    requestQuote,
    requestCurrentLocation,
    clearQuote,
  } = useDeliveryQuote()
  const [open, setOpen] = useState(false)
  const [customerName, setCustomerName] = useState("")
  const [tableNumber, setTableNumber] = useState("")
  const [address, setAddress] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [orderError, setOrderError] = useState("")
  const [phoneError, setPhoneError] = useState("")
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null)
  const submissionLock = useRef(false)

  function chooseDeliveryType(value: DeliveryType) {
    if (!setDeliveryType(value)) return
    clearNotice()
    setOrderError("")
    setPhoneError("")
    if (value !== "DELIVERY") clearQuote()
  }

  async function selectCoordinates(latitude: number, longitude: number) {
    await requestQuote({ latitude, longitude, address: address || undefined })
  }

  async function getCurrentLocation() {
    await requestCurrentLocation(address || undefined)
  }

  async function submitOrder() {
    if (submissionLock.current) return
    if (items.length === 0) {
      setOrderError("Agrega al menos un plato antes de confirmar.")
      return
    }
    if (!customerName.trim()) {
      setOrderError("Completa tu nombre.")
      return
    }

    const hasPhone = Boolean(customerPhone.trim())
    const normalizedPhone = normalizeCustomerPhone(customerPhone)
    if (
      (deliveryType === "DELIVERY" && !normalizedPhone) ||
      (hasPhone && !normalizedPhone)
    ) {
      setPhoneError(
        deliveryType === "DELIVERY" && !hasPhone
          ? "El WhatsApp es obligatorio para los pedidos a domicilio."
          : "Ingresa un celular colombiano válido de 10 dígitos que empiece por 3.",
      )
      return
    }

    submissionLock.current = true
    setSubmitting(true)
    setOrderError("")
    setPhoneError("")
    try {
      const input: CreateOrderInput = {
        customerName: customerName.trim(),
        customerPhone: normalizedPhone,
        deliveryType,
        tableNumber:
          deliveryType === "DINE_IN" ? tableNumber.trim() || null : null,
        items: items.map((item) => ({
          menuItemId: item.productId,
          quantity: item.quantity,
          removedOptionIds: item.removedOptionIds,
          selectedOptionIds: item.selectedOptionIds,
          notes: item.notes || undefined,
        })),
      }

      if (deliveryType === "DELIVERY") {
        if (deliveryBlocked) {
          setOrderError("Quita del carrito los platos que no admiten domicilio.")
          return
        }
        if (!address.trim() || !coordinates) {
          setOrderError("Indica la dirección y selecciona una ubicación en el mapa.")
          return
        }

        const currentQuote = await requestQuote({
          ...coordinates,
          address: address.trim(),
        })
        if (!currentQuote) return
        input.deliveryAddress = address.trim()
        input.latitude = coordinates.latitude
        input.longitude = coordinates.longitude
      }

      const order = await ordersApi.create(input)
      setCreatedOrder({
        ...order,
        customerPhone: order.customerPhone ?? normalizedPhone,
      })
      clearCart()
      clearQuote()
      setCustomerName("")
      setTableNumber("")
      setAddress("")
    } catch (cause) {
      setOrderError(
        cause instanceof Error
          ? cause.message
          : "No se pudo enviar el pedido. Revisa la disponibilidad e inténtalo de nuevo.",
      )
    } finally {
      submissionLock.current = false
      setSubmitting(false)
    }
  }

  function closeSheet(nextOpen: boolean) {
    setOpen(nextOpen)
    if (!nextOpen) setCreatedOrder(null)
  }

  return (
    <Sheet open={open} onOpenChange={closeSheet}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full overscroll-contain border-l border-stone-200 bg-white p-0 text-zinc-900 backdrop-blur-md sm:max-w-md">
        <SheetHeader className="border-b border-stone-200 px-5 py-5 pr-14">
          <SheetTitle className="font-serif text-2xl">Tu pedido</SheetTitle>
          <SheetDescription className="text-stone-600">
            Confirma tus platos y los datos de entrega.
          </SheetDescription>
        </SheetHeader>

        {createdOrder ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
              <Check className="h-6 w-6" />
            </span>
            <h3 className="font-serif text-2xl">Pedido recibido</h3>
            <p className="text-sm text-stone-600">
              Tu número de pedido es{" "}
              <span className="font-medium text-rose-700">
                #{createdOrder.orderNumber ?? createdOrder.id.slice(0, 8)}
              </span>
              .
            </p>
            {createdOrder.customerPhone ? (
              <p
                role="status"
                aria-live="polite"
                className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-left text-sm text-emerald-900"
              >
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <span>
                  Enviamos la confirmación y el resumen completo de tu pedido #
                  {createdOrder.orderNumber ?? createdOrder.id.slice(0, 8)} a
                  tu WhatsApp ({createdOrder.customerPhone}).
                </span>
              </p>
            ) : (
              <p
                role="status"
                className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm text-stone-600"
              >
                Tu pedido se registró sin WhatsApp. Tu número de pedido es #
                {createdOrder.orderNumber ?? createdOrder.id.slice(0, 8)}.
              </p>
            )}
            <Button className="mt-2 min-h-[44px] w-full" onClick={() => closeSheet(false)}>
              Continuar
            </Button>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4">
              {items.length === 0 ? (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center text-stone-600">
                  <ShoppingBag className="h-8 w-8 text-rose-700/70" />
                  <p>Tu carrito está vacío.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {items.map((item) => (
                      <article
                        key={item.cartItemKey}
                        className="flex gap-3 border-b border-stone-200 pb-4"
                      >
                        <div className="min-w-0 flex-1">
                          <h3 className="font-medium text-zinc-900">{item.name}</h3>
                          <p className="mt-1 text-sm text-rose-700">
                            {currency.format(item.price)}
                          </p>
                          {(item.modifiers.removed.length > 0 ||
                            item.modifiers.sauces.length > 0 ||
                            item.modifiers.addons.length > 0 ||
                            item.notes) && (
                            <div className="mt-2 space-y-1 text-xs text-stone-600">
                              {item.modifiers.removed.length > 0 && (
                                <p className="text-rose-700">
                                  SIN {item.modifiers.removed.join(", ")}
                                </p>
                              )}
                              {item.modifiers.sauces.length > 0 && (
                                <p>Salsas: {item.modifiers.sauces.join(", ")}</p>
                              )}
                              {item.modifiers.addons.length > 0 && (
                                <p>
                                  Extras: {item.modifiers.addons.map((addon) => addon.name).join(", ")}
                                </p>
                              )}
                              {item.notes && <p>Nota: {item.notes}</p>}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label={`Disminuir cantidad de ${item.name}`}
                            className="min-h-[44px] min-w-[44px] border-stone-200 bg-transparent"
                            onClick={() =>
                              updateQuantity(item.cartItemKey, item.quantity - 1)
                            }
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="min-w-7 text-center">{item.quantity}</span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label={`Aumentar cantidad de ${item.name}`}
                            disabled={item.quantity >= item.maxQuantityPerOrder}
                            className="min-h-[44px] min-w-[44px] border-stone-200 bg-transparent"
                            onClick={() =>
                              updateQuantity(item.cartItemKey, item.quantity + 1)
                            }
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Quitar ${item.name} del carrito`}
                            className="min-h-[44px] min-w-[44px] text-rose-700"
                            onClick={() => removeItem(item.cartItemKey)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {notice && (
                    <p role="status" className="text-sm text-amber-700">
                      {notice}
                    </p>
                  )}

                  <section className="space-y-3">
                    <h3 className="text-xs uppercase tracking-[0.18em] text-stone-600">
                      Datos de contacto
                    </h3>
                    <label className="block space-y-1.5 text-sm text-stone-600">
                      Nombre
                      <input
                        type="text"
                        autoComplete="name"
                        maxLength={120}
                        value={customerName}
                        onChange={(event) => setCustomerName(event.target.value)}
                        className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
                      />
                    </label>
                    <label className="block space-y-1.5 text-sm text-stone-600">
                      WhatsApp
                      <input
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        name="customerPhone"
                        required={deliveryType === "DELIVERY"}
                        aria-required={deliveryType === "DELIVERY"}
                        aria-invalid={Boolean(phoneError)}
                        aria-describedby={phoneError ? "customer-phone-error" : undefined}
                        maxLength={32}
                        value={customerPhone}
                        onChange={(event) => {
                          setCustomerPhone(event.target.value)
                          setPhoneError("")
                        }}
                        className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
                      />
                      {deliveryType !== "DELIVERY" && (
                        <p className="text-xs leading-relaxed text-stone-600">
                          Opcional: ingresa tu WhatsApp para recibir tu número
                          de pedido y resumen
                        </p>
                      )}
                      {deliveryType === "DELIVERY" && (
                        <p className="text-xs text-stone-600">
                          Obligatorio para recibir la confirmación de tu domicilio.
                        </p>
                      )}
                      {phoneError && (
                        <p id="customer-phone-error" role="alert" className="text-sm text-rose-700">
                          {phoneError}
                        </p>
                      )}
                    </label>
                  </section>

                  <section className="space-y-3">
                    <h3 className="text-xs uppercase tracking-[0.18em] text-stone-600">
                      Modalidad
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      <Button
                        type="button"
                        variant={deliveryType === "DINE_IN" ? "default" : "outline"}
                        className="min-h-[44px] border-stone-200 px-2 text-xs sm:text-sm"
                        onClick={() => chooseDeliveryType("DINE_IN")}
                      >
                        <Utensils className="h-4 w-4 shrink-0" />
                        Para aquí
                      </Button>
                      <Button
                        type="button"
                        variant={deliveryType === "PICKUP" ? "default" : "outline"}
                        className="min-h-[44px] border-stone-200 px-2 text-xs sm:text-sm"
                        onClick={() => chooseDeliveryType("PICKUP")}
                      >
                        <ShoppingBag className="h-4 w-4 shrink-0" />
                        Para llevar
                      </Button>
                      <Button
                        type="button"
                        variant={deliveryType === "DELIVERY" ? "default" : "outline"}
                        disabled={deliveryBlocked}
                        className="min-h-[44px] border-stone-200 px-2 text-xs sm:text-sm"
                        onClick={() => chooseDeliveryType("DELIVERY")}
                      >
                        <Truck className="h-4 w-4 shrink-0" />
                        Domicilio
                      </Button>
                    </div>
                    {deliveryType === "DINE_IN" && (
                      <label className="block space-y-1.5 text-sm text-stone-600">
                        Número de mesa (opcional)
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={20}
                          value={tableNumber}
                          onChange={(event) => setTableNumber(event.target.value)}
                          className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
                        />
                      </label>
                    )}
                    {deliveryBlocked && (
                      <p className="text-sm text-amber-700">
                        Hay platos de este pedido que solo están disponibles para recoger.
                      </p>
                    )}
                  </section>

                  {deliveryType === "DELIVERY" && (
                    <section className="space-y-3">
                      <label className="block space-y-1.5 text-sm text-stone-600">
                        Dirección
                        <input
                          type="text"
                          autoComplete="street-address"
                          maxLength={300}
                          value={address}
                          onChange={(event) => setAddress(event.target.value)}
                          className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
                        />
                      </label>
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-[44px] w-full border-stone-200 bg-transparent"
                        onClick={() => void getCurrentLocation()}
                        disabled={quoteLoading}
                      >
                        <MapPin className="mr-2 h-4 w-4" />
                        {quoteLoading
                          ? "Calculando tarifa..."
                          : "Usar mi ubicación actual"}
                      </Button>
                      <p className="text-xs text-stone-600">
                        O selecciona el punto de entrega en el mapa.
                      </p>
                      <DeliveryMap
                        coordinates={coordinates}
                        onSelect={(latitude, longitude) =>
                          void selectCoordinates(latitude, longitude)
                        }
                      />
                      {quoteError && (
                        <p role="alert" className="text-sm text-rose-700">
                          {quoteError}
                        </p>
                      )}
                      {quote && (
                        <div className="rounded-md border border-stone-200 bg-white p-3 text-sm">
                          <div className="flex justify-between gap-4">
                            <span className="text-stone-600">Distancia aproximada</span>
                            <span>{quote.distanceKm.toFixed(2)} km</span>
                          </div>
                          <div className="mt-2 flex justify-between gap-4">
                            <span className="text-stone-600">Domicilio</span>
                            <span className="text-rose-700">{currency.format(quote.fee)}</span>
                          </div>
                          {quote.estimatedDurationMinutes !== null && (
                            <p className="mt-2 text-xs text-stone-600">
                              Tiempo estimado: {quote.estimatedDurationMinutes} min
                            </p>
                          )}
                        </div>
                      )}
                    </section>
                  )}
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="space-y-3 border-t border-stone-200 px-5 py-4">
                <div className="flex justify-between text-base">
                  <span className="text-stone-600">Subtotal</span>
                  <span>{currency.format(subtotal)}</span>
                </div>
                {deliveryType === "DELIVERY" && quote && (
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-600">Domicilio · {quote.distanceKm.toFixed(2)} km</span>
                    <span>{currency.format(quote.fee)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-stone-200 pt-3 font-semibold">
                  <span>Total estimado</span>
                  <span className="text-rose-700">
                    {currency.format(subtotal + (deliveryType === "DELIVERY" ? quote?.fee ?? 0 : 0))}
                  </span>
                </div>
                {orderError && (
                  <p role="alert" className="text-sm text-rose-700">
                    {orderError}
                  </p>
                )}
                <Button
                  type="button"
                  className="min-h-[52px] w-full py-3.5"
                  disabled={submitting || quoteLoading}
                  onClick={() => void submitOrder()}
                >
                  {submitting ? "Enviando pedido..." : "Confirmar pedido"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-[44px] w-full text-stone-600"
                  disabled={submitting}
                  onClick={clearCart}
                >
                  Vaciar carrito · {itemCount}
                </Button>
              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
