export type PublicPaymentMethod =
  | "CASH"
  | "NEQUI"
  | "DAVIPLATA"
  | "TRANSFER"
  | "CARD"
  | "WOMPI_WIDGET"
  | "WOMPI_QR"

export interface PublicPaymentMethodOption {
  value: PublicPaymentMethod
  label: string
}

export interface PublicRestaurant {
  id: string
  slug: string
  name: string
  address: string | null
  phone: string | null
  latitude: number | null
  longitude: number | null
  deliveryEnabled: boolean
  maxDeliveryDistanceKm: number
  minOrderForDelivery: number
  freeDeliveryFrom: number | null
  paymentMethods: PublicPaymentMethodOption[]
}
