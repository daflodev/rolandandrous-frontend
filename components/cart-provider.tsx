"use client"

import {
  createContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { menuApi } from "@/lib/api/menu.api"
import type { CartContextValue, CartItem } from "@/types/cart"
import type { DeliveryType } from "@/types/delivery"
import type { PublicRestaurant } from "@/types/menu"
import { getProductQuantityLimit, type PublicMenuProduct } from "@/types/product"
import type { ProductCustomization } from "@/types/modifier"

export const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = "roland-rous-cart-v1"

function cartKey(
  productId: string,
  removedOptionIds: string[],
  selectedOptionIds: string[],
  selectedExtraIds: string[],
  excludedIngredients: string[],
  notes: string,
) {
  return `${productId}:${JSON.stringify([
    [...removedOptionIds].sort(),
    [...selectedOptionIds].sort(),
    [...selectedExtraIds].sort(),
    [...excludedIngredients].sort(),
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
    (typeof item.maxQuantityPerOrder === "number" ||
      item.maxQuantityPerOrder === null) &&
    typeof item.deliveryAvailable === "boolean" &&
    (typeof item.imageUrl === "string" || item.imageUrl === null)
  )
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [customerPhone, setCustomerPhoneState] = useState("")
  const [deliveryType, setDeliveryTypeState] = useState<DeliveryType>("PICKUP")
  const [restaurant, setRestaurant] = useState<PublicRestaurant | null>(null)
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
              const selectedExtraIds = normalized.selectedExtraIds ?? []
              const excludedIngredients = normalized.excludedIngredients ?? []
              const notes = normalized.notes ?? ""
              return {
                ...normalized,
                cartItemKey: cartKey(
                  normalized.productId,
                  removedOptionIds,
                  selectedOptionIds,
                  selectedExtraIds,
                  excludedIngredients,
                  notes,
                ),
                removedOptionIds,
                selectedOptionIds,
                selectedExtraIds,
                excludedIngredients,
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
    } catch (error) {
      console.error("No se pudo restaurar el carrito local.", error)
      setNotice("No fue posible restaurar el carrito guardado.")
    }

    const phoneFromWhatsApp = new URLSearchParams(window.location.search).get("phone")
    if (phoneFromWhatsApp) setCustomerPhoneState(phoneFromWhatsApp)
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (items.length === 0 || restaurant) return
    let active = true
    void menuApi
      .full()
      .then(({ restaurant: publicRestaurant }) => {
        if (active) setRestaurant(publicRestaurant)
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error("No se pudo cargar la configuración pública del restaurante.", error)
        setNotice("No se pudo cargar la configuración del restaurante para el checkout.")
      })
    return () => {
      active = false
    }
  }, [items.length, restaurant])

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
    () =>
      !restaurant?.deliveryEnabled ||
      items.some((item) => !item.deliveryAvailable),
    [items, restaurant],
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
    product: PublicMenuProduct,
    customization?: ProductCustomization,
    quantity = 1,
  ) {
    const limit = getProductQuantityLimit(product)
    const removedOptionIds = customization?.removedOptionIds ?? []
    const selectedOptionIds = customization?.selectedOptionIds ?? []
    const selectedExtraIds = customization?.selectedExtraIds ?? []
    const excludedIngredients = customization?.excludedIngredients ?? []
    const notes = customization?.notes ?? ""
    const key = cartKey(
      product.id,
      removedOptionIds,
      selectedOptionIds,
      selectedExtraIds,
      excludedIngredients,
      notes,
    )
    const totalForProduct = items
      .filter((item) => item.productId === product.id)
      .reduce((total, item) => total + item.quantity, 0)
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      (limit !== null && totalForProduct + quantity > limit)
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
          selectedExtraIds,
          excludedIngredients,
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

    const otherProductQuantity = items
      .filter(
        (entry) =>
          entry.productId === item.productId && entry.cartItemKey !== cartItemKey,
      )
      .reduce((total, entry) => total + entry.quantity, 0)
    const availableQuantity =
      item.maxQuantityPerOrder === null
        ? quantity
        : Math.max(0, item.maxQuantityPerOrder - otherProductQuantity)
    const nextQuantity = Math.min(quantity, availableQuantity)
    if (quantity > nextQuantity) {
      setNotice(
        `El máximo permitido para ${item.name} es ${item.maxQuantityPerOrder}.`,
      )
    }
    setItems((current) =>
      current.map((entry) =>
        entry.cartItemKey === cartItemKey
          ? { ...entry, quantity: nextQuantity }
          : entry,
      ),
    )
  }

  function setDeliveryType(type: DeliveryType) {
    if (type === "DELIVERY" && !restaurant?.deliveryEnabled) {
      setNotice("El restaurante no tiene habilitado el servicio a domicilio.")
      return false
    }
    if (type === "DELIVERY" && items.some((item) => !item.deliveryAvailable)) {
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
    restaurant,
    setRestaurant,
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
