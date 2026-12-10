export interface DeliveryQuoteInput {
  latitude: number
  longitude: number
  address?: string
}

export interface DeliveryQuote {
  distanceKm: number
  fee: number
  estimatedDurationMinutes: number | null
  source: "OSRM" | "HAVERSINE"
}

export type DeliveryType = "DINE_IN" | "PICKUP" | "DELIVERY"
