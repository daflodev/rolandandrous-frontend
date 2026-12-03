"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { categoriesApi } from "@/lib/api/categories.api"
import { useDebounce } from "@/hooks/use-debounce"
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/types/category"

export function useAdminCategories(search = "") {
  const debouncedSearch = useDebounce(search, 350)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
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
      const result = await categoriesApi.listAdmin(
        debouncedSearch,
        controller.signal,
      )
      if (controllerRef.current === controller) setCategories(result)
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "No se pudieron cargar las categorías.")
      }
    } finally {
      if (controllerRef.current === controller) setLoading(false)
    }
  }, [debouncedSearch])

  useEffect(() => {
    void refresh()
    return () => {
      controllerRef.current?.abort()
      controllerRef.current = null
    }
  }, [refresh])

  async function create(input: CreateCategoryInput) {
    setSaving(true)
    setError("")
    try {
      const category = await categoriesApi.create(input)
      await refresh()
      return category
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo crear la categoría.")
      throw cause
    } finally {
      setSaving(false)
    }
  }

  async function update(id: string, input: UpdateCategoryInput) {
    setBusyIds((current) => [...new Set([...current, id])])
    setError("")
    try {
      const category = await categoriesApi.update(id, input)
      await refresh()
      return category
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo actualizar la categoría.")
      throw cause
    } finally {
      setBusyIds((current) => current.filter((busyId) => busyId !== id))
    }
  }

  async function remove(id: string) {
    setBusyIds((current) => [...new Set([...current, id])])
    setError("")
    try {
      await categoriesApi.remove(id)
      setCategories((current) => current.filter((category) => category.id !== id))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo eliminar la categoría.")
      throw cause
    } finally {
      setBusyIds((current) => current.filter((busyId) => busyId !== id))
    }
  }

  const activeCategories = useMemo(
    () => categories.filter((category) => category.isActive),
    [categories],
  )

  return {
    categories,
    activeCategories,
    loading,
    saving,
    error,
    busyIds,
    refresh,
    create,
    update,
    remove,
  }
}
