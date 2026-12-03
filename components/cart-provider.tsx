"use client"

import {
  createContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { CartContextValue, CartItem } from "@/types/cart"
import type { DeliveryType } from "@/types/delivery"
import type { Product } from "@/types/product"
import type { ProductCustomization } from "@/types/modifier"

export const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = "roland-rous-cart-v1"

function cartKey(
  productId: string,
  removedOptionIds: string[],
  selectedOptionIds: string[],
  notes: string,
) {
  return `${productId}:${JSON.stringify([
    [...removedOptionIds].sort(),
    [...selectedOptionIds].sort(),
    notes.trim(),
  ])}`
}

function emptyModifiers() {
  return { removed: [], sauces: [], addons: [] }
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false
  const item = value as Partial<CartItem>
  return (
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    typeof item.quantity === "number" &&
    typeof item.maxQuantityPerOrder === "number" &&
    typeof item.deliveryAvailable === "boolean" &&
    (typeof item.imageUrl === "string" || item.imageUrl === null)
  )
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [customerPhone, setCustomerPhoneState] = useState("")
  const [deliveryType, setDeliveryTypeState] = useState<DeliveryType>("PICKUP")
  const [notice, setNotice] = useState("")
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed: unknown = JSON.parse(saved)
        if (
          typeof parsed === "object" &&
          parsed !== null &&
          "items" in parsed &&
          Array.isArray(parsed.items) &&
          parsed.items.every(isCartItem)
        ) {
          setItems(
            parsed.items.map((item) => {
              const normalized = item as CartItem
              const removedOptionIds = normalized.removedOptionIds ?? []
              const selectedOptionIds = normalized.selectedOptionIds ?? []
              const notes = normalized.notes ?? ""
              return {
                ...normalized,
                cartItemKey:
                  normalized.cartItemKey ??
                  cartKey(normalized.productId, removedOptionIds, selectedOptionIds, notes),
                removedOptionIds,
                selectedOptionIds,
                modifiers: normalized.modifiers ?? emptyModifiers(),
                notes,
              }
            }),
          )
          if ("customerPhone" in parsed && typeof parsed.customerPhone === "string") {
            setCustomerPhoneState(parsed.customerPhone)
          }
        } else {
          throw new Error("Los datos guardados del carrito no tienen un formato válido.")
        }
      }

      const phoneFromWhatsApp = new URLSearchParams(window.location.search).get("phone")
      if (phoneFromWhatsApp) setCustomerPhoneState(phoneFromWhatsApp)
    } catch (error) {
      console.error("No se pudo restaurar el carrito local.", error)
      setNotice("No fue posible restaurar el carrito guardado.")
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, customerPhone }),
      )
    } catch (error) {
      console.error("No se pudo guardar el carrito local.", error)
      setNotice("No fue posible guardar el carrito en este dispositivo.")
    }
  }, [customerPhone, hydrated, items])

  const deliveryBlocked = useMemo(
    () => items.some((item) => !item.deliveryAvailable),
    [items],
  )
  const itemCount = useMemo(
    () => items.reduce((count, item) => count + item.quantity, 0),
    [items],
  )
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  )

  function addItem(
    product: Product,
    customization?: ProductCustomization,
    quantity = 1,
  ) {
    const limit = Math.min(product.stock, product.maxQuantityPerOrder)
    const removedOptionIds = customization?.removedOptionIds ?? []
    const selectedOptionIds = customization?.selectedOptionIds ?? []
    const notes = customization?.notes ?? ""
    const key = cartKey(product.id, removedOptionIds, selectedOptionIds, notes)
    const existing = items.find((item) => item.cartItemKey === key)
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      (existing?.quantity ?? 0) + quantity > limit
    ) {
      setNotice(`Alcanzaste el máximo permitido para ${product.name}.`)
      return false
    }

    setItems((current) => {
      const currentItem = current.find((item) => item.cartItemKey === key)
      if (currentItem) {
        return current.map((item) =>
          item.cartItemKey === key
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      }
      const modifiers = customization?.modifiers ?? emptyModifiers()
      return [
        ...current,
        {
          cartItemKey: key,
          productId: product.id,
          name: product.name,
          price: customization?.unitPrice ?? product.price,
          imageUrl: product.imageUrl,
          quantity,
          maxQuantityPerOrder: limit,
          deliveryAvailable: product.deliveryAvailable,
          removedOptionIds,
          selectedOptionIds,
          modifiers,
          notes,
        },
      ]
    })
    setNotice("")
    return true
  }

  function updateQuantity(cartItemKey: string, quantity: number) {
    const item = items.find((current) => current.cartItemKey === cartItemKey)
    if (!item) return
    if (quantity <= 0) {
      setItems((current) => current.filter((entry) => entry.cartItemKey !== cartItemKey))
      return
    }
    if (quantity > item.maxQuantityPerOrder) {
      setNotice(`El máximo permitido para ${item.name} es ${item.maxQuantityPerOrder}.`)
    }
    setItems((current) =>
      current.map((entry) =>
        entry.cartItemKey === cartItemKey
          ? { ...entry, quantity: Math.min(quantity, entry.maxQuantityPerOrder) }
          : entry,
      ),
    )
  }

  function setDeliveryType(type: DeliveryType) {
    if (type === "DELIVERY" && deliveryBlocked) {
      setNotice("Hay platos del carrito que no están disponibles para domicilio.")
      return false
    }
    setDeliveryTypeState(type)
    setNotice("")
    return true
  }

  function setCustomerPhone(phone: string) {
    setCustomerPhoneState(phone)
  }

  function removeItem(cartItemKey: string) {
    setItems((current) => current.filter((item) => item.cartItemKey !== cartItemKey))
  }

  function clearCart() {
    setItems([])
    setDeliveryTypeState("PICKUP")
    setNotice("")
  }

  const value: CartContextValue = {
    items,
    itemCount,
    subtotal,
    customerPhone,
    deliveryType,
    deliveryBlocked,
    notice,
    setCustomerPhone,
    setDeliveryType,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    clearNotice: () => setNotice(""),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
