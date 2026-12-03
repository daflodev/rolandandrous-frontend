"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { adminApi } from "@/lib/api/admin.api"
import type { DashboardMetrics } from "@/types/metrics"

export function useAdminMetrics() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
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
      const result = await adminApi.metrics(controller.signal)
      if (controllerRef.current === controller) setMetrics(result)
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "No se pudieron cargar las métricas.")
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

  return { metrics, loading, error, refresh }
}
