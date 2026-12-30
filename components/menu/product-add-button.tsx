"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCustomizerModal } from "@/components/menu/product-customizer-modal"
import { useCart } from "@/hooks/use-cart"
import type { PublicMenuProduct } from "@/types/product"

export function ProductAddButton({
  product,
  className,
}: {
  product: PublicMenuProduct
  className?: string
}) {
  const { addItem } = useCart()
  const [open, setOpen] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    if (!confirmed) return
    const timeout = window.setTimeout(() => setConfirmed(false), 900)
    return () => window.clearTimeout(timeout)
  }, [confirmed])

  function addPlainProduct() {
    if (
      product.recipeItems.length > 0 ||
      product.modifierGroups?.some((group) => group.options.length > 0)
    ) {
      setOpen(true)
      return
    }
    addItem(product)
    setConfirmed(true)
  }

  return (
    <>
      <motion.div whileTap={{ scale: 0.92 }} transition={{ duration: 0.14 }}>
        <Button
          type="button"
          aria-label={`Agregar ${product.name} al carrito`}
          className={className ?? "min-h-[44px] min-w-[44px]"}
          onClick={addPlainProduct}
        >
          <AnimatePresence initial={false} mode="wait">
            {confirmed ? (
              <motion.span
                key="confirmed"
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.82 }}
                transition={{ duration: 0.16 }}
                className="inline-flex items-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em]">Listo</span>
              </motion.span>
            ) : (
              <motion.span
                key="add"
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.82 }}
                transition={{ duration: 0.16 }}
                className="inline-flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.08em]">Agregar</span>
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </motion.div>
      <ProductCustomizerModal
        open={open}
        onOpenChange={setOpen}
        product={product}
      />
    </>
  )
}

