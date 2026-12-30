import type {
  CreateOrderInput,
  Order,
  PublicOrderLookupResult,
  PublicTrackedOrder,
} from "@/types/order"
import { RESTAURANT_SLUG, apiRequest } from "./client"

export interface SavedTrackingOrder {
  id: string
  trackingToken: string
}

const TRACKING_STORAGE_KEY = "roland-rous-tracking-order-v1"

export const ordersApi = {
  create(input: CreateOrderInput) {
    return apiRequest<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },

  trackByToken(trackingToken: string) {
    const query = new URLSearchParams({ trackingToken })
    return apiRequest<PublicTrackedOrder>(
      `/public/orders/track?${query.toString()}`,
    )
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
