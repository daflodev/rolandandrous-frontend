"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { adminApi } from "@/lib/api/admin.api"
import type { Order, OrderStatus } from "@/types/order"

export function useAdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busyIds, setBusyIds] = useState<string[]>([])
  const controllerRef = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setError("")
    try {
      const result = await adminApi.listOrders(controller.signal)
      if (controllerRef.current === controller) setOrders(result)
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "No se pudieron cargar los pedidos.")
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

  async function updateStatus(id: string, status: OrderStatus) {
    setBusyIds((current) => [...new Set([...current, id])])
    setError("")
    try {
      const order = await adminApi.updateOrderStatus(id, status)
      setOrders((current) =>
        current.map((item) => (item.id === id ? order : item)),
      )
      return order
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo cambiar el estado del pedido.")
      throw cause
    } finally {
      setBusyIds((current) => current.filter((busyId) => busyId !== id))
    }
  }

  return { orders, loading, error, busyIds, refresh, updateStatus }
}
