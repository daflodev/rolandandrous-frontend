"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ShoppingBag, Package, ArrowLeft, Settings, Tags, ChefHat, ClipboardList } from "lucide-react"
import { Button } from "@/components/ui/button"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
  { icon: ShoppingBag, label: "Pedidos", href: "/admin/pedidos" },
  { icon: ClipboardList, label: "Tomar Pedido (Mesero)", href: "/admin/tomar-pedido" },
  { icon: ChefHat, label: "Cocina", href: "/admin/cocina" },
  { icon: Package, label: "Inventario", href: "/admin/inventario" },
  { icon: Tags, label: "Categorías", href: "/admin/categorias" },
  { icon: Settings, label: "Configuración", href: "/admin/configuracion" },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex w-14 shrink-0 flex-col border-r border-stone-200 bg-white shadow-sm sm:w-16 lg:w-64">
      <div className="border-b border-stone-200 p-2 sm:p-3 lg:p-6">
        <div className="flex items-center justify-center gap-3 lg:justify-start">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50">
            <span className="font-serif text-lg text-rose-700">RR</span>
          </div>
          <div className="hidden min-w-0 lg:block">
            <div className="truncate font-serif font-medium text-zinc-900">Roland & Rous</div>
            <div className="text-xs text-stone-600">Admin Panel</div>
          </div>
        </div>
      </div>

      <nav aria-label="Administración" className="flex-1 space-y-2 p-1.5 sm:p-2 lg:p-4">
        {menuItems.map((item) => {
          const isActive = item.href === "/admin"
            ? pathname === "/admin" || pathname === "/admin/dashboard"
            : pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link key={item.href} href={item.href} aria-label={item.label}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                aria-label={item.label}
                title={item.label}
                className="min-h-[44px] w-full justify-center px-0 lg:justify-start lg:px-3"
              >
                <item.icon className="h-4 w-4 shrink-0 lg:mr-3" />
                <span className="hidden lg:inline">{item.label}</span>
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-stone-200 p-1.5 sm:p-2 lg:p-4">
        <Button variant="outline" className="min-h-[44px] w-full justify-center bg-transparent px-0 lg:justify-start lg:px-3" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4 shrink-0 lg:mr-3" />
            <span className="hidden lg:inline">Volver al Sitio</span>
          </Link>
        </Button>
      </div>
    </aside>
  )
}
