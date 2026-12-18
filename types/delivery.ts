export interface DeliveryQuoteInput {
  restaurantId: string
  latitude: number
  longitude: number
  subtotal: number
  address?: string
}

export interface DeliveryQuote {
  distanceKm: number
  deliveryFee: number
  freeDelivery: boolean
}

export type DeliveryType = "DINE_IN" | "PICKUP" | "DELIVERY"
