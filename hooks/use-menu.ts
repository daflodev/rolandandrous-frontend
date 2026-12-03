"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { menuApi } from "@/lib/api/menu.api"
import type { Category, Product } from "@/types/product"

export function useMenu() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const controllerRef = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setError("")
    try {
      const [nextProducts, nextCategories] = await Promise.all([
        menuApi.list(controller.signal),
        menuApi.categories(controller.signal),
      ])
      if (controllerRef.current === controller) {
        setProducts(nextProducts)
        setCategories(nextCategories)
      }
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "No se pudo cargar el menú.")
      }
    } finally {
      if (controllerRef.current === controller) setLoading(false)
    }
  }, [])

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
