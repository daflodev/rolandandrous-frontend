"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingCart, Phone } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { CartSheet } from "@/components/cart-sheet"
import { useCart } from "@/hooks/use-cart"

export function ClientHeader() {
  const pathname = usePathname()
  const { itemCount } = useCart()

  const isActive = (path: string) => pathname === path

  return (
    <header className="public-header sticky top-0 z-50 border-b backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--public-brand-soft-border)] bg-[var(--public-brand-soft)] sm:h-10 sm:w-10">
              <span className="public-display text-base text-[var(--public-brand-soft-text)] sm:text-lg">RR</span>
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="public-display truncate text-sm font-semibold tracking-wide text-[var(--public-text)] sm:text-lg">Roland and Rous</span>
              <span className="hidden text-[10px] uppercase tracking-[0.2em] text-[var(--public-text-secondary)] sm:block">Comida callejera</span>
            </div>
          </Link>

          <nav aria-label="Navegación principal" className="flex shrink-0 items-center gap-2 sm:gap-5">
            <Link
              href="/"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs font-medium transition-colors duration-300 ease-out hover:text-[var(--public-brand-soft-text)] sm:text-sm ${
                isActive("/") ? "text-[var(--public-brand-soft-text)]" : "text-[var(--public-text-secondary)]"
              }`}
            >
              Inicio
            </Link>
            <Link
              href="/menu"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-xs font-medium transition-colors duration-300 ease-out hover:text-[var(--public-brand-soft-text)] sm:text-sm ${
                isActive("/menu") ? "text-[var(--public-brand-soft-text)]" : "text-[var(--public-text-secondary)]"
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
            <Button asChild variant="ghost" size="icon" className="min-h-[44px] min-w-[44px] gap-2 text-[var(--public-text-secondary)] hover:bg-[var(--public-surface-secondary)] hover:text-[var(--public-text)] sm:w-auto sm:px-3">
              <a href="tel:+573008548502" aria-label="Llamar al 300 8548 502">
                <Phone className="h-4 w-4" />
                <span className="hidden text-sm sm:inline">300 8548 502</span>
              </a>
            </Button>

            <CartSheet>
              <Button variant="outline" size="icon" aria-label={`Abrir carrito${itemCount ? `, ${itemCount} productos` : ""}`} className="relative min-h-[44px] min-w-[44px] border-[var(--public-border)] bg-transparent text-[var(--public-text)] hover:border-[var(--public-border-hover)] hover:bg-[var(--public-surface-secondary)]">
                <ShoppingCart className="h-4 w-4" />
                <AnimatePresence initial={false} mode="popLayout">
                  {itemCount > 0 && (
                    <motion.span
                      key={itemCount}
                      initial={{ opacity: 0, y: 8, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.9 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--public-brand)] px-1 text-xs text-[var(--public-text)]"
                    >
                      {itemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </CartSheet>
          </div>
        </div>
      </div>
    </header>
  )
}
