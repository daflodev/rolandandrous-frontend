import type { DeliveryType } from "./delivery"
import type { OrderModifierSnapshot, ProductCustomization } from "./modifier"
import type { Product } from "./product"

export interface CartItem {
  cartItemKey: string
  productId: string
  name: string
  price: number
  imageUrl: string | null
  quantity: number
  maxQuantityPerOrder: number
  deliveryAvailable: boolean
  removedOptionIds: string[]
  selectedOptionIds: string[]
  modifiers: OrderModifierSnapshot
  notes: string
}

export interface CartContextValue {
  items: CartItem[]
  itemCount: number
  subtotal: number
  customerPhone: string
  deliveryType: DeliveryType
  deliveryBlocked: boolean
  notice: string
  setCustomerPhone: (phone: string) => void
  setDeliveryType: (type: DeliveryType) => boolean
  addItem: (
    product: Product,
    customization?: ProductCustomization,
    quantity?: number,
  ) => boolean
  updateQuantity: (cartItemKey: string, quantity: number) => void
  removeItem: (cartItemKey: string) => void
  clearCart: () => void
  clearNotice: () => void
}
