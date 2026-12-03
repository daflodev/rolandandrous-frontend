"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { adminApi } from "@/lib/api/admin.api"
import type { KdsOrder, Order } from "@/types/order"

export function useKdsOrders() {
  const [orders, setOrders] = useState<KdsOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [newOrderIds, setNewOrderIds] = useState<string[]>([])
  const controllerRef = useRef<AbortController | null>(null)
  const initializedRef = useRef(false)
  const seenIdsRef = useRef(new Set<string>())

  const refresh = useCallback(async () => {
    if (controllerRef.current && !controllerRef.current.signal.aborted) return
    const controller = new AbortController()
    controllerRef.current = controller
    setError("")
    try {
      const [kdsResult, allOrders] = await Promise.all([
        adminApi.listKdsOrders(controller.signal),
        adminApi.listOrders(controller.signal),
      ])
      if (controllerRef.current !== controller) return
      const readyOrders = allOrders
        .filter((order) => order.status === "READY")
        .map(toKdsOrder)
      const resultById = new Map<string, KdsOrder>()
      for (const order of [...kdsResult, ...readyOrders]) {
        resultById.set(order.id, order)
      }
      const result = Array.from(resultById.values()).sort(
        (left, right) =>
          new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
      )
      const incomingIds = result.map((order) => order.id)
      const newIds = initializedRef.current
        ? incomingIds.filter((id) => !seenIdsRef.current.has(id))
        : []
      for (const id of incomingIds) seenIdsRef.current.add(id)
      initializedRef.current = true
      setOrders(result)
      if (newIds.length > 0) setNewOrderIds(newIds)
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setError(
          cause instanceof Error ? cause.message : "No se pudieron cargar los pedidos de cocina.",
        )
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    void refresh()
    const timer = window.setInterval(() => void refresh(), 5000)
    return () => {
      window.clearInterval(timer)
      controllerRef.current?.abort()
      controllerRef.current = null
    }
  }, [refresh])

  function dismissNewOrders() {
    setNewOrderIds([])
  }

  return { orders, loading, error, newOrderIds, refresh, dismissNewOrders }
}

function toKdsOrder(order: Order): KdsOrder {
  return {
    ...order,
    elapsedSeconds: Math.max(
      0,
      Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 1000),
    ),
    items: order.items.map((item) => ({
      ...item,
      product:
        item.product ??
        (item.menuItem ? { name: item.menuItem.name } : null),
      modifiers: item.modifiers ?? null,
      notes: item.notes ?? null,
    })),
  }
}
