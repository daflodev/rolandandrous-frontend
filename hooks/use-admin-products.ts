"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { adminApi } from "@/lib/api/admin.api"
import type {
  CreateProductInput,
  Product,
  UpdateProductInput,
} from "@/types/product"

export function useAdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busyIds, setBusyIds] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.listProducts(controller.signal)
      if (controllerRef.current === controller) setProducts(result)
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "No se pudo cargar el inventario.")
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

  async function create(input: CreateProductInput) {
    setSaving(true)
    setError("")
    try {
      const product = await adminApi.createProduct(input)
      setProducts((current) => [product, ...current])
      return product
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo crear el plato.")
      throw cause
    } finally {
      setSaving(false)
    }
  }

  async function update(id: string, input: UpdateProductInput) {
    setBusyIds((current) => [...new Set([...current, id])])
    setError("")
    try {
      const product = await adminApi.updateProduct(id, input)
      setProducts((current) =>
        current.map((item) => (item.id === id ? product : item)),
      )
      return product
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo actualizar el plato.")
      throw cause
    } finally {
      setBusyIds((current) => current.filter((busyId) => busyId !== id))
    }
  }

  async function remove(id: string) {
    setBusyIds((current) => [...new Set([...current, id])])
    setError("")
    try {
      await adminApi.deleteProduct(id)
      setProducts((current) => current.filter((item) => item.id !== id))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo retirar el plato.")
      throw cause
    } finally {
      setBusyIds((current) => current.filter((busyId) => busyId !== id))
    }
  }

  return {
    products,
    loading,
    error,
    busyIds,
    saving,
    refresh,
    create,
    update,
    remove,
  }
}
