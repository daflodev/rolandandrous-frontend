"use client"

import { useCallback, useEffect, useState } from "react"
import { adminApi } from "@/lib/api/admin.api"
import type {
  AdminSettingsResponse,
  UpdateSettingsInput,
} from "@/types/settings"

export function useAdminSettings() {
  const [settings, setSettings] = useState<AdminSettingsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const refresh = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setSettings(await adminApi.settings())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo cargar la configuración.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  async function update(input: UpdateSettingsInput) {
    setSaving(true)
    setError("")
    try {
      const result = await adminApi.updateSettings(input)
      setSettings(result)
      return result
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo guardar la configuración.")
      throw cause
    } finally {
      setSaving(false)
    }
  }

  return { settings, loading, saving, error, refresh, update }
}
