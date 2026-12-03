"use client"

import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface AdminHeaderProps {
  admin: { email: string; name?: string | null; full_name?: string | null }
  loggingOut: boolean
  logoutError: string
  onLogout: () => void
}

export function AdminHeader({ admin, loggingOut, logoutError, onLogout }: AdminHeaderProps) {
  const displayName = admin.name || admin.full_name || "Administrador"

  return (
    <header className="flex min-h-16 items-center justify-between gap-3 border-b border-stone-200 bg-white px-3 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="hidden sm:flex">
          <AvatarFallback className="bg-rose-50 text-rose-700">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 text-sm">
          <div className="truncate font-medium text-zinc-900">{displayName}</div>
          <div className="truncate text-stone-600">{admin.email}</div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {logoutError && <p role="alert" className="max-w-40 text-xs text-rose-700 sm:max-w-64 sm:text-sm">{logoutError}</p>}
        <Button
          variant="outline"
          className="min-h-[44px] border-stone-200 bg-transparent px-3 text-stone-600 hover:border-rose-200 hover:bg-rose-50"
          onClick={onLogout}
          disabled={loggingOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">{loggingOut ? "Cerrando..." : "Cerrar sesión"}</span>
          <span className="sr-only sm:hidden">{loggingOut ? "Cerrando sesión" : "Cerrar sesión"}</span>
        </Button>
      </div>
    </header>
  )
}
