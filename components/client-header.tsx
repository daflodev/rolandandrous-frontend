"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingCart, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CartSheet } from "@/components/cart-sheet"
import { useCart } from "@/hooks/use-cart"

export function ClientHeader() {
  const pathname = usePathname()
  const { itemCount } = useCart()

  const isActive = (path: string) => pathname === path

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 shadow-sm backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 sm:h-10 sm:w-10">
              <span className="font-serif text-base text-rose-700 sm:text-lg">RR</span>
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-serif text-sm font-medium tracking-wide text-zinc-900 sm:text-lg">Roland and Rous</span>
              <span className="hidden text-[10px] uppercase tracking-[0.2em] text-stone-600 sm:block">Comidas rapidas</span>
            </div>
          </Link>

          <nav aria-label="Navegación principal" className="flex shrink-0 items-center gap-2 sm:gap-5">
            <Link
              href="/"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs font-medium transition-colors duration-300 ease-out hover:text-rose-700 sm:text-sm ${
                isActive("/") ? "text-rose-700" : "text-stone-600"
              }`}
            >
              Inicio
            </Link>
            <Link
              href="/menu"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs font-medium transition-colors duration-300 ease-out hover:text-rose-700 sm:text-sm ${
                isActive("/menu") ? "text-rose-700" : "text-stone-600"
              }`}
            >
              Menú
            </Link>
            {/* <Link
              href="/reservas"
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive("/reservas") ? "text-primary" : "text-foreground"
              }`}
            >
              Reservas
            </Link> */}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button asChild variant="ghost" size="icon" className="min-h-[44px] min-w-[44px] gap-2 text-stone-600 hover:bg-stone-100 hover:text-rose-700 sm:w-auto sm:px-3">
              <a href="tel:+573008548502" aria-label="Llamar al 300 8548 502">
                <Phone className="h-4 w-4" />
                <span className="hidden text-sm sm:inline">300 8548 502</span>
              </a>
            </Button>

            <CartSheet>
              <Button variant="outline" size="icon" aria-label={`Abrir carrito${itemCount ? `, ${itemCount} productos` : ""}`} className="relative min-h-[44px] min-w-[44px] border-stone-200 bg-transparent text-zinc-900 hover:border-rose-200 hover:bg-rose-50">
                <ShoppingCart className="h-4 w-4" />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-xs text-zinc-900">
                    {itemCount}
                  </span>
                )}
              </Button>
            </CartSheet>
          </div>
        </div>
      </div>
    </header>
  )
}
