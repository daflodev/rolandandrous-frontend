import type {
  CreateOrderInput,
  CreatePublicOrderInput,
  Order,
  PublicOrder,
  PublicOrderLookupResult,
  PublicOrderStatus,
  PublicOrderSummary,
  PublicTrackedOrder,
} from "@/types/order"
import type { PublicPaymentMethod } from "@/types/menu"
import { RESTAURANT_SLUG, apiRequest } from "./client"

export interface SavedTrackingOrder {
  id: string
  trackingToken: string
}

interface PublicOrderResponse {
  id: string
  orderNumber: string | number
  displayOrderNumber?: string | number | null
  subtotal: number | string
  tax: number | string
  deliveryFee: number | string
  deliveryDistanceKm: number | null
  total_amount: number | string
  status: PublicOrderStatus
  is_paid: boolean
  paymentMethod: string | null
  paymentStatus: "PAID" | "PENDING"
  customerPhone: string | null
  trackingToken?: string
}

interface PublicOrdersByIdResponse {
  id: string
  orderNumber: string
  status: PublicOrderStatus
  orderType: "TAKEOUT" | "DELIVERY"
  paymentMethod: string | null
  paymentStatus: "PAID" | "PENDING"
  customerPhone: string | null
  deliveryAddress: string | null
  items: Array<{
    name: string
    quantity: number
    unit_price: number
  }>
  total_amount: number
  createdAt: string
}

const TRACKING_STORAGE_KEY = "roland-rous-tracking-order-v1"
const publicOrderStatuses = new Set<PublicOrderStatus>([
  "pending",
  "awaiting_confirmation",
  "preparing",
  "ready",
  "on_the_way",
  "served",
  "delivered",
  "completed",
  "cancelled",
])
const publicPaymentMethods = new Set<PublicPaymentMethod>([
  "CASH",
  "NEQUI",
  "DAVIPLATA",
  "TRANSFER",
  "CARD",
  "WOMPI_WIDGET",
  "WOMPI_QR",
])

function isPublicPaymentMethod(value: string): value is PublicPaymentMethod {
  return publicPaymentMethods.has(value as PublicPaymentMethod)
}

function toAmount(value: number | string, field: string): number {
  const amount = Number(value)
  if (!Number.isFinite(amount)) {
    throw new Error(`El campo ${field} de la orden no es válido.`)
  }
  return amount
}

function normalizePublicPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  const localPhone =
    digits.length === 12 && digits.startsWith("57") ? digits.slice(2) : digits
  if (!/^3\d{9}$/.test(localPhone)) {
    throw new Error(
      "Ingresa un celular colombiano válido de 10 dígitos que empiece por 3.",
    )
  }
  return `+57${localPhone}`
}

function validatePublicOrder(
  input: CreatePublicOrderInput,
  enabledPaymentMethods: PublicPaymentMethod[],
): string | undefined {
  if (!input.restaurantId) throw new Error("No se pudo identificar el restaurante.")
  if (!input.customerName.trim()) throw new Error("Completa tu nombre.")

  if (input.deliveryType === "DINE_IN") {
    if (
      !input.tableNumber ||
      !Number.isInteger(Number(input.tableNumber)) ||
      Number(input.tableNumber) < 1
    ) {
      throw new Error("Ingresa un número de mesa válido.")
    }
    return undefined
  }

  if (!input.customerPhone) {
    throw new Error("El teléfono de contacto es obligatorio.")
  }
  if (
    !input.customerEmail ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())
  ) {
    throw new Error("Ingresa un correo electrónico válido.")
  }
  if (!input.paymentMethod || !enabledPaymentMethods.includes(input.paymentMethod)) {
    throw new Error("Selecciona un método de pago habilitado por el restaurante.")
  }

  if (input.deliveryType === "DELIVERY") {
    if (!input.deliveryAddress?.trim()) {
      throw new Error("La dirección de entrega es obligatoria.")
    }
    if (
      input.latitude === undefined ||
      input.longitude === undefined ||
      !Number.isFinite(input.latitude) ||
      !Number.isFinite(input.longitude)
    ) {
      throw new Error("Selecciona una ubicación válida para la entrega.")
    }
  }

  return normalizePublicPhone(input.customerPhone)
}

function mapPublicOrder(order: PublicOrderResponse): PublicOrder {
  if (!publicOrderStatuses.has(order.status)) {
    throw new Error("El servidor devolvió un estado de pedido no reconocido.")
  }
  if (order.paymentMethod && !isPublicPaymentMethod(order.paymentMethod)) {
    throw new Error("El servidor devolvió un método de pago no reconocido.")
  }
  const paymentMethod =
    order.paymentMethod && isPublicPaymentMethod(order.paymentMethod)
      ? order.paymentMethod
      : null
  return {
    id: order.id,
    orderNumber: String(order.orderNumber),
    displayOrderNumber: order.displayOrderNumber,
    subtotal: toAmount(order.subtotal, "subtotal"),
    tax: toAmount(order.tax, "tax"),
    deliveryFee: toAmount(order.deliveryFee, "deliveryFee"),
    deliveryDistanceKm: order.deliveryDistanceKm,
    total_amount: toAmount(order.total_amount, "total_amount"),
    status: order.status,
    is_paid: order.is_paid,
    paymentMethod,
    paymentStatus: order.paymentStatus,
    customerPhone: order.customerPhone,
    trackingToken: order.trackingToken,
  }
}

export const ordersApi = {
  create(input: CreateOrderInput) {
    return apiRequest<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },

  async createPublic(
    input: CreatePublicOrderInput,
    enabledPaymentMethods: PublicPaymentMethod[],
  ): Promise<PublicOrder> {
    const customerPhone = validatePublicOrder(input, enabledPaymentMethods)
    const body = {
      restaurantId: input.restaurantId,
      orderType:
        input.deliveryType === "PICKUP"
          ? "TAKEOUT"
          : input.deliveryType,
      ...(input.paymentMethod ? { paymentMethod: input.paymentMethod } : {}),
      customerName: input.customerName.trim(),
      ...(customerPhone ? { customerPhone } : {}),
      ...(input.customerEmail
        ? { customerEmail: input.customerEmail.trim().toLowerCase() }
        : {}),
      ...(input.deliveryAddress
        ? { deliveryAddress: input.deliveryAddress.trim() }
        : {}),
      ...(input.deliveryType === "DINE_IN"
        ? { tableNum: Number(input.tableNumber) }
        : {}),
      ...(input.latitude !== undefined && input.longitude !== undefined
        ? { latitude: input.latitude, longitude: input.longitude }
        : {}),
      items: input.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        notes: item.notes?.trim() || undefined,
        modifiers: {
          selectedOptionIds: item.selectedOptionIds,
          selectedExtras: item.selectedExtraIds.map((id) => ({ id })),
          excludedIngredients: item.excludedIngredients,
        },
      })),
    }

    const response = await apiRequest<{
      success: boolean
      message: string
      order: PublicOrderResponse
    }>("/public/orders", {
      method: "POST",
      body: JSON.stringify(body),
    })

    const order = mapPublicOrder(response.order)
    if (order.trackingToken) {
      saveTrackingOrder({ id: order.id, trackingToken: order.trackingToken })
    }
    return order
  },

  trackByToken(trackingToken: string) {
    const query = new URLSearchParams({ trackingToken })
    return apiRequest<PublicTrackedOrder>(
      `/public/orders/track?${query.toString()}`,
    )
  },

  async trackByIds(
    slug = RESTAURANT_SLUG,
    orderIds: string[],
  ): Promise<PublicOrderSummary[]> {
    const orders = await apiRequest<PublicOrdersByIdResponse[]>(
      `/public/orders/${encodeURIComponent(slug)}/track`,
      {
        method: "POST",
        body: JSON.stringify({ orderIds }),
      },
    )
    return orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unit_price,
      })),
      totalAmount: order.total_amount,
    }))
  },

  lookupByEmail(email: string, slug = RESTAURANT_SLUG) {
    return apiRequest<PublicOrderLookupResult[]>(
      `/public/orders/${encodeURIComponent(slug)}/lookup-email`,
      {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      },
    )
  },
}

export function saveTrackingOrder(order: SavedTrackingOrder): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(order))
  } catch (error) {
    console.error("No se pudo guardar el acceso de seguimiento del pedido.", error)
  }
}

export function getSavedTrackingOrder(): SavedTrackingOrder | null {
  if (typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(TRACKING_STORAGE_KEY)
    if (!value) return null
    const parsed: unknown = JSON.parse(value)
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("id" in parsed) ||
      typeof parsed.id !== "string" ||
      !("trackingToken" in parsed) ||
      typeof parsed.trackingToken !== "string"
    ) {
      throw new Error("El acceso de seguimiento guardado no tiene un formato válido.")
    }
    return { id: parsed.id, trackingToken: parsed.trackingToken }
  } catch (error) {
    console.error("No se pudo leer el acceso de seguimiento guardado.", error)
    return null
  }
}
