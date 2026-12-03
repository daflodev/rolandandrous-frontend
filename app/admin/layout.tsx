"use client"

import { useCallback, useEffect, useState, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminHeader } from "@/components/admin/admin-header"
import { authApi } from "@/lib/api/auth.api"
import { ApiError } from "@/lib/api/client"
import { Button } from "@/components/ui/button"
import type { AdminUser } from "@/types/auth"

export default function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [sessionError, setSessionError] = useState("")
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState("")

  useEffect(() => {
    let active = true

    authApi.me()
      .then((user) => {
        if (active) setAdmin(user)
      })
      .catch((cause) => {
        if (!active) return
        if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`)
          return
        }
        setSessionError(cause instanceof Error ? cause.message : "No se pudo validar la sesión.")
      })
      .finally(() => {
        if (active) setSessionLoading(false)
      })

    return () => {
      active = false
    }
  }, [pathname, router])

  const logout = useCallback(async () => {
    setLoggingOut(true)
    setLogoutError("")
    try {
      await authApi.logout()
      router.replace("/login")
      router.refresh()
    } catch (cause) {
      setLogoutError(cause instanceof Error ? cause.message : "No se pudo cerrar la sesión.")
    } finally {
      setLoggingOut(false)
    }
  }, [router])

  if (sessionLoading || !admin) {
    if (sessionError) {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#FAF9F6] px-4 text-center text-stone-600">
          <p role="alert">No se pudo validar la sesión: {sessionError}</p>
          <Button variant="outline" onClick={() => window.location.reload()} className="border-stone-200 bg-transparent">
            Reintentar
          </Button>
        </main>
      )
    }
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm text-stone-600">
        Verificando sesión administrativa...
      </main>
    )
  }

  return (
    <div className="flex h-dvh bg-[#FAF9F6]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader
          admin={admin}
          loggingOut={loggingOut}
          logoutError={logoutError}
          onLogout={logout}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
