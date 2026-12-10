import type { DeliveryType } from "./delivery"
import type { OrderModifierSnapshot } from "./modifier"

export type OrderStatus =
  | "PENDING"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED"

export interface OrderItem {
  id: string
  menuItemId: string
  quantity: number
  price: number
  menuItem: {
    id: string
    name: string
    price: number
  } | null
  product?: { name: string } | null
  modifiers?: OrderModifierSnapshot | null
  notes?: string | null
}

export interface Order {
  id: string
  status: OrderStatus
  total: number
  deliveryType: DeliveryType
  tableNumber?: string | null
  deliveryAddress: string | null
  deliveryDistanceKm: number | null
  deliveryFee: number | string
  customerName: string | null
  customerPhone: string | null
  items: OrderItem[]
  orderNumber?: number | string | null
  notes?: string | null
  latitude?: number | null
  longitude?: number | null
  createdAt: string
  updatedAt: string
}

export interface KdsOrder extends Order {
  elapsedSeconds: number
  items: Array<
    OrderItem & {
      product: { name: string } | null
      modifiers: OrderModifierSnapshot | null
      notes: string | null
    }
  >
}

export interface CreateOrderItemInput {
  menuItemId: string
  quantity: number
  removedOptionIds?: string[]
  selectedOptionIds?: string[]
  notes?: string
}

export interface CreateOrderInput {
  customerName: string
  customerPhone?: string | null
  deliveryType: DeliveryType
  tableNumber?: string | null
  deliveryAddress?: string
  latitude?: number
  longitude?: number
  items: CreateOrderItemInput[]
}

export interface UpdateOrderStatusInput {
  status: OrderStatus
}
