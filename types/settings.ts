export interface StoreSettings {
  id: number
  name: string
  latitude: number | null
  longitude: number | null
  deliveryEnabled: boolean
  maxDeliveryDistanceKm: number | null
  timezone: string
  whatsappCooldownSeconds: number
  autoPrintTickets: boolean
  updatedAt: string
}

export interface DeliveryRate {
  id?: string
  minDistanceKm: number
  maxDistanceKm: number
  fee: number | string
  isActive: boolean
}

export interface DeliveryRateInput {
  minDistanceKm: number
  maxDistanceKm: number
  fee: number
  isActive: boolean
}

export interface UpdateSettingsInput {
  name?: string
  latitude?: number | null
  longitude?: number | null
  deliveryEnabled?: boolean
  maxDeliveryDistanceKm?: number | null
  timezone?: string
  whatsappCooldownSeconds?: number
  autoPrintTickets?: boolean
  deliveryRates?: DeliveryRateInput[]
}

export interface AdminSettingsResponse {
  storeConfig: StoreSettings | null
  deliveryRates: DeliveryRate[]
}
