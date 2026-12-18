"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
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

  function addPlainProduct() {
    if (
      product.recipeItems.length > 0 ||
      product.modifierGroups?.some((group) => group.options.length > 0)
    ) {
      setOpen(true)
      return
    }
    addItem(product)
  }

  return (
    <>
      <Button
        type="button"
        aria-label={`Agregar ${product.name} al carrito`}
        className={className ?? "min-h-[44px] min-w-[44px]"}
        onClick={addPlainProduct}
      >
        <Plus className="h-4 w-4" />
      </Button>
      <ProductCustomizerModal
        open={open}
        onOpenChange={setOpen}
        product={product}
      />
    </>
  )
}

