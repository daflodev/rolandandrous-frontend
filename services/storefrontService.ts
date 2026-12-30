import type {
  CreatePublicOrderInput,
  PublicOrder,
  PublicOrderStatus,
} from "@/types/order"
import type { PublicPaymentMethod } from "@/types/menu"
import { storeApi, storeApiRequest } from "@/lib/storeApi"

export const STORE_ROUTES = (slug: string) => {
  const restaurantPath = `/${encodeURIComponent(slug)}`
  return {
    fullMenu: `${restaurantPath}/full`,
    orders: `${restaurantPath}/orders`,
    pay: (orderId: string) =>
      `${restaurantPath}/orders/${encodeURIComponent(orderId)}/pay`,
    orderStatus: (orderId: string) =>
      `${restaurantPath}/orders/${encodeURIComponent(orderId)}/status`,
  }
}

export interface StoreOrderPayload {
  tableId?: string | null
  tableNum?: number
  orderType: "DINE_IN" | "TAKEOUT" | "DELIVERY"
  paymentMethod?: PublicPaymentMethod
  customerName: string
  customerPhone?: string
  customerEmail?: string
  deliveryAddress?: string
  deliveryReference?: string
  customerNotes?: string
  latitude?: number
  longitude?: number
  locationUrl?: string
  items: Array<{
    productId: string
    quantity: number
    notes?: string | null
    modifiers?: {
      selectedExtras?: Array<{
        id?: string
        name?: string
        price?: number
      }>
      selectedOptionIds?: string[]
      excludedIngredients?: string[]
    }
  }>
}

interface StoreOrderResponse {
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

interface StoreOrderEnvelope {
  success: boolean
  message: string
  order: StoreOrderResponse
}

export interface InitiateStorePaymentPayload {
  itemIds?: string[]
  customerEmail?: string
  paymentType: "WIDGET" | "NATIVE_QR"
  redirectUrl?: string
}

export interface StorePaymentResponse {
  success: boolean
  isNativeQR: boolean
  qrData: string
  publicKey: string
  currency: string
  amountInCents: number
  reference: string
  checkoutUrl: string
}

export interface StoreOrderStatus {
  id: string
  status: PublicOrderStatus
  isPaid: boolean
  source: string
}

function toAmount(value: number | string, field: string): number {
  const amount = Number(value)
  if (!Number.isFinite(amount)) {
    throw new Error(`El campo ${field} de la orden no es válido.`)
  }
  return amount
}

function isPublicPaymentMethod(value: string): value is PublicPaymentMethod {
  return [
    "CASH",
    "NEQUI",
    "DAVIPLATA",
    "TRANSFER",
    "CARD",
    "WOMPI_WIDGET",
    "WOMPI_QR",
  ].includes(value)
}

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

function mapOrder(order: StoreOrderResponse): PublicOrder {
  if (!publicOrderStatuses.has(order.status)) {
    throw new Error("El servidor devolvió un estado de pedido no reconocido.")
  }
  const paymentMethod = order.paymentMethod
  if (paymentMethod !== null && !isPublicPaymentMethod(paymentMethod)) {
    throw new Error("El servidor devolvió un método de pago no reconocido.")
  }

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
    paymentMethod: paymentMethod ?? null,
    paymentStatus: order.paymentStatus,
    customerPhone: order.customerPhone,
    trackingToken: order.trackingToken,
  }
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

export const storefrontService = {
  getFullMenu<T>(slug: string, signal?: AbortSignal): Promise<T> {
    const route = STORE_ROUTES(slug).fullMenu
    return storeApiRequest(() => storeApi.get<T>(route, { signal }))
  },

  async createOrder(
    slug: string,
    payload: StoreOrderPayload,
  ): Promise<PublicOrder> {
    const response = await storeApiRequest<StoreOrderEnvelope>(() =>
      storeApi.post(STORE_ROUTES(slug).orders, payload),
    )
    return mapOrder(response.order)
  },

  async createPublicOrder(
    slug: string,
    input: CreatePublicOrderInput,
    enabledPaymentMethods: PublicPaymentMethod[],
  ): Promise<PublicOrder> {
    const customerPhone = validatePublicOrder(input, enabledPaymentMethods)
    const payload: StoreOrderPayload = {
      orderType:
        input.deliveryType === "PICKUP" ? "TAKEOUT" : input.deliveryType,
      customerName: input.customerName.trim(),
      ...(input.paymentMethod ? { paymentMethod: input.paymentMethod } : {}),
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

    return this.createOrder(slug, payload)
  },

  initiatePayment(
    slug: string,
    orderId: string,
    payload: InitiateStorePaymentPayload,
  ): Promise<StorePaymentResponse> {
    return storeApiRequest(() =>
      storeApi.post(STORE_ROUTES(slug).pay(orderId), payload),
    )
  },

  getOrderStatus(
    slug: string,
    orderId: string,
  ): Promise<StoreOrderStatus> {
    return storeApiRequest<StoreOrderStatus>(() =>
      storeApi.get<StoreOrderStatus>(STORE_ROUTES(slug).orderStatus(orderId)),
    )
  },
}
