import type { DeliveryType } from "./delivery"
import type { PublicPaymentMethod } from "./menu"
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

export type PublicOrderStatus =
  | "pending"
  | "awaiting_confirmation"
  | "preparing"
  | "ready"
  | "on_the_way"
  | "served"
  | "delivered"
  | "completed"
  | "cancelled"

export interface CreatePublicOrderInput {
  restaurantId: string
  customerName: string
  customerPhone?: string
  customerEmail?: string
  deliveryType: DeliveryType
  paymentMethod?: PublicPaymentMethod
  tableNumber?: string | null
  deliveryAddress?: string
  latitude?: number
  longitude?: number
  items: Array<{
    productId: string
    quantity: number
    selectedOptionIds: string[]
    selectedExtraIds: string[]
    excludedIngredients: string[]
    notes?: string
  }>
}

export interface PublicOrder {
  id: string
  orderNumber: string
  displayOrderNumber?: string | number | null
  subtotal: number
  tax: number
  deliveryFee: number
  deliveryDistanceKm: number | null
  total_amount: number
  status: PublicOrderStatus
  is_paid: boolean
  paymentMethod: PublicPaymentMethod | null
  paymentStatus: "PAID" | "PENDING"
  customerPhone: string | null
  trackingToken?: string
}

export interface PublicTrackedOrder {
  id: string
  orderNumber: string
  type: "TAKEOUT" | "DELIVERY"
  status: PublicOrderStatus
  createdAt: string
  subtotal: number
  totalAmount: number
  isPaid: boolean
  paymentStatus: "PAID" | "PENDING"
  paymentMethod: string | null
  customerName: string | null
  customerPhone: string | null
  customerEmail: string | null
  deliveryAddress: string | null
  deliveryReference: string | null
  items: Array<{
    id: string
    name: string
    quantity: number
    unitPrice: number
  }>
}

export interface PublicOrderSummary {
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
    unitPrice: number
  }>
  totalAmount: number
  createdAt: string
}

export type PublicOrderLookupResult = PublicOrderSummary
