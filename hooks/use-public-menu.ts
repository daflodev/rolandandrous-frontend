"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useCart } from "@/hooks/use-cart"
import { menuApi } from "@/lib/api/menu.api"
import type { Category } from "@/types/category"
import type { PublicMenuProduct } from "@/types/product"

export function usePublicMenu() {
  const [products, setProducts] = useState<PublicMenuProduct[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const controllerRef = useRef<AbortController | null>(null)
  const { setRestaurant } = useCart()

  const refresh = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setError("")
    try {
      const menu = await menuApi.full(undefined, controller.signal)
      if (controllerRef.current === controller) {
        setProducts(menu.products)
        setCategories(menu.categories)
        setRestaurant(menu.restaurant)
      }
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "No se pudo cargar el menú.")
      }
    } finally {
      if (controllerRef.current === controller) setLoading(false)
    }
  }, [setRestaurant])

  useEffect(() => {
    void refresh()
    return () => {
      controllerRef.current?.abort()
      controllerRef.current = null
    }
  }, [refresh])

  const filteredProducts =
    selectedCategoryId === "all"
      ? products
      : products.filter((product) => product.categoryId === selectedCategoryId)

  return {
    products: filteredProducts,
    allProducts: products,
    categories,
    selectedCategoryId,
    setSelectedCategoryId,
    loading,
    error,
    refresh,
  }
}
