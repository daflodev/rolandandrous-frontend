"use client"

import { useContext } from "react"
import { CartContext } from "@/components/cart-provider"

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider.")
  }
  return context
}
