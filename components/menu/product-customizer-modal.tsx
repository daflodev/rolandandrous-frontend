"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useCart } from "@/hooks/use-cart"
import type { ProductCustomization, PublicModifierGroup } from "@/types/modifier"
import { getProductQuantityLimit, type PublicMenuProduct } from "@/types/product"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

export function ProductCustomizerModal({
  open,
  onOpenChange,
  product,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: PublicMenuProduct
}) {
  const { addItem, notice } = useCart()
  const groups = product.modifierGroups ?? []
  const ingredientGroups = groups.filter((group) => group.type === "EXCLUSION")
  const sauceGroups = groups.filter((group) => group.type === "SAUCE")
  const addonGroups = groups.filter((group) => group.type === "ADDON")
  const choiceGroups = groups.filter((group) => group.type === "CHOICE")
  const quantityLimit = getProductQuantityLimit(product)
  const [removedIds, setRemovedIds] = useState<string[]>([])
  const [removedRecipeIds, setRemovedRecipeIds] = useState<string[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [customizationError, setCustomizationError] = useState("")

  useEffect(() => {
    if (!open) return
    setRemovedIds([])
    setSelectedIds(
      groups
        .filter((group) => group.type !== "EXCLUSION")
        .flatMap((group) =>
          group.options
            .filter((option) => option.isDefault && option.isActive)
            .map((option) => option.id),
        ),
    )
    setNotes("")
    setQuantity(1)
    setRemovedRecipeIds([])
    setCustomizationError("")
  }, [groups, open])

  const selectedAddons = [...addonGroups, ...choiceGroups].flatMap((group) =>
    group.options
      .filter((option) => option.isActive && selectedIds.includes(option.id))
      .map((option) => ({
        id: option.id,
        name: option.name,
        price: Number(option.extraPrice ?? option.price),
      })),
  )
  const excludedIngredients = product.recipeItems
    .filter((item) => removedRecipeIds.includes(item.id))
    .map((item) => item.ingredient.name)
  const removedIngredientNames = [
    ...ingredientGroups.flatMap((group) =>
      group.options
        .filter((option) => removedIds.includes(option.id))
        .map((option) => option.name),
    ),
    ...excludedIngredients,
  ]
  const selectedOptionIds = [...new Set([...selectedIds, ...removedIds])]
  const unitPrice =
    product.price + selectedAddons.reduce((total, addon) => total + addon.price, 0)
  const customization: ProductCustomization = {
    removedOptionIds: [...removedIds, ...removedRecipeIds],
    selectedOptionIds,
    selectedExtraIds: selectedAddons.map((addon) => addon.id),
    excludedIngredients,
    modifiers: {
      removed: removedIngredientNames,
      sauces: sauceGroups.flatMap((group) =>
        group.options
          .filter((option) => selectedIds.includes(option.id))
          .map((option) => option.name),
      ),
      addons: selectedAddons,
    },
    notes: notes.trim(),
    unitPrice,
  }

  function toggleOption(group: PublicModifierGroup, optionId: string) {
    setSelectedIds((current) => {
      if (current.includes(optionId)) {
        return current.filter((id) => id !== optionId)
      }
      const optionIds = group.options.map((option) => option.id)
      const selectedInGroup = current.filter((id) => optionIds.includes(id))
      if (group.maxSelect === 1) {
        return [...current.filter((id) => !optionIds.includes(id)), optionId]
      }
      if (group.maxSelect !== null && selectedInGroup.length >= group.maxSelect) {
        return current
      }
      return [...current, optionId]
    })
  }

  function addToCart() {
    const invalidGroup = groups.find((group) => {
      if (group.type === "EXCLUSION") return false
      const selectedCount = group.options.filter((option) =>
        selectedIds.includes(option.id),
      ).length
      const minimum = group.isRequired
        ? Math.max(1, group.minSelect)
        : group.minSelect
      return (
        selectedCount < minimum ||
        (group.maxSelect !== null && selectedCount > group.maxSelect)
      )
    })
    if (invalidGroup) {
      setCustomizationError(`Selecciona las opciones requeridas de ${invalidGroup.name}.`)
      return
    }
    setCustomizationError("")
    if (addItem(product, customization, quantity)) onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        overlayClassName="bg-[#121214]/80 backdrop-blur-sm"
        className="!fixed !bottom-0 !left-0 !top-auto !max-h-[92dvh] !w-full !translate-x-0 !translate-y-0 overflow-hidden rounded-t-sm rounded-b-none border-x-0 border-b-0 border-[#2D2D33] bg-[#19191D] p-0 text-[#ECE8E1] shadow-none data-[state=open]:animate-none data-[state=closed]:animate-none sm:!bottom-auto sm:!left-[50%] sm:!top-[50%] sm:!max-w-xl sm:!-translate-x-1/2 sm:!-translate-y-1/2 sm:rounded-sm sm:border"
      >
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className="flex min-h-0 flex-1 flex-col"
        >
        <DialogHeader className="border-b border-[#2D2D33] px-5 py-5 pr-14">
          <DialogTitle className="font-display text-2xl uppercase">{product.name}</DialogTitle>
          <DialogDescription className="text-[#9E9890]">
            Personaliza tu plato a tu gusto.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {notice && (
            <p role="status" className="rounded-sm border border-[rgba(184,134,59,0.35)] bg-[rgba(184,134,59,0.14)] px-3 py-2 text-sm text-[#B8863B]">
              {notice}
            </p>
          )}
          {customizationError && (
            <p role="alert" className="text-sm text-[#D87F7F]">
              {customizationError}
            </p>
          )}
          {product.recipeItems.length > 0 && (
            <section className="space-y-3">
              <SectionHeading number="1" title="Ingredientes incluidos">
                Toca para quitar un ingrediente.
              </SectionHeading>
              <div className="flex flex-wrap gap-2">
                {product.recipeItems.map((item) => {
                  const removed = removedRecipeIds.includes(item.id)
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      layout
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={removed}
                      onClick={() =>
                        setRemovedRecipeIds((current) =>
                          removed
                            ? current.filter((id) => id !== item.id)
                            : [...current, item.id],
                        )
                      }
                      className={`min-h-[44px] rounded-full border px-3 text-sm ${
                        removed
                          ? "border-[rgba(168,50,50,0.35)] bg-[rgba(168,50,50,0.14)] font-medium text-[#D87F7F]"
                          : "border-[#2D2D33] bg-[#212126] text-[#ECE8E1] hover:border-[#463536]"
                      }`}
                    >
                      <AnimatePresence initial={false} mode="wait">
                        {removed ? (
                          <motion.span
                            key="removed"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.14 }}
                            className="inline-flex items-center gap-1"
                          >
                            <span className="text-xs uppercase tracking-wide">Sin</span>
                            {item.ingredient.name}
                          </motion.span>
                        ) : (
                          <motion.span
                            key="included"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.14 }}
                          >
                            {item.ingredient.name}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  )
                })}
              </div>
            </section>
          )}
          {ingredientGroups.length > 0 && (
            <section className="space-y-3">
              <SectionHeading number="1" title="Ingredientes incluidos">
                Toca para quitar un ingrediente.
              </SectionHeading>
              {ingredientGroups.map((group) => (
                <div key={group.id} className="flex flex-wrap gap-2">
                  {group.options
                    .filter((option) => option.isActive)
                    .map((option) => {
                      const removed = removedIds.includes(option.id)
                      return (
                        <motion.button
                          key={option.id}
                          type="button"
                          layout
                          whileTap={{ scale: 0.96 }}
                          aria-pressed={removed}
                          onClick={() =>
                            setRemovedIds((current) =>
                              removed
                                ? current.filter((id) => id !== option.id)
                                : [...current, option.id],
                            )
                          }
                          className={`min-h-[44px] rounded-full border px-3 text-sm ${
                            removed
                              ? "border-[rgba(168,50,50,0.35)] bg-[rgba(168,50,50,0.14)] font-medium text-[#D87F7F]"
                              : "border-[#2D2D33] bg-[#212126] text-[#ECE8E1] hover:border-[#463536]"
                          }`}
                        >
                          <AnimatePresence initial={false} mode="wait">
                            {removed ? (
                              <motion.span
                                key="removed"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.14 }}
                                className="inline-flex items-center gap-1"
                              >
                                <span className="text-xs uppercase tracking-wide">Sin</span>
                                {option.name}
                              </motion.span>
                            ) : (
                              <motion.span
                                key="included"
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.14 }}
                              >
                                {option.name}
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      )
                    })}
                </div>
              ))}
            </section>
          )}

          {sauceGroups.length > 0 && (
            <section className="space-y-3">
              <SectionHeading number="2" title="Elige tus salsas">
                Selección sin costo extra.
              </SectionHeading>
              {sauceGroups.map((group) => {
                const options = group.options.filter((option) => option.isActive)
                const selectedCount = options.filter((option) =>
                  selectedIds.includes(option.id),
                ).length
                return (
                  <div key={group.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-[#9E9890]">{group.name}</p>
                      {group.maxSelect !== null && group.maxSelect > 0 && (
                        <span className="rounded-full bg-[#212126] px-2.5 py-1 text-xs text-[#9E9890]">
                          {selectedCount} / {group.maxSelect}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {options.map((option) => {
                        const selected = selectedIds.includes(option.id)
                        return (
                          <motion.button
                            key={option.id}
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            aria-pressed={selected}
                            onClick={() => toggleOption(group, option.id)}
                            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3 text-sm ${
                              selected
                                ? "border-[rgba(168,50,50,0.35)] bg-[rgba(168,50,50,0.14)] text-[#D87F7F]"
                                : "border-[#2D2D33] bg-[#212126] text-[#ECE8E1] hover:border-[#463536]"
                            }`}
                          >
                            {selected && <Check className="h-4 w-4" />}
                            {option.name}
                          </motion.button>
                        )
                      })}
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        aria-pressed={selectedCount === 0}
                        onClick={() =>
                          setSelectedIds((current) =>
                            current.filter((id) => !options.some((option) => option.id === id)),
                          )
                        }
                        className={`min-h-[44px] rounded-full border px-3 text-sm ${
                          selectedCount === 0
                            ? "border-[#463536] bg-[#212126] text-[#ECE8E1]"
                            : "border-[#2D2D33] bg-[#212126] text-[#9E9890] hover:border-[#463536]"
                        }`}
                      >
                        Sin salsas
                      </motion.button>
                    </div>
                  </div>
                )
              })}
            </section>
          )}

          {choiceGroups.length > 0 && (
            <section className="space-y-3">
              <SectionHeading number="3" title="Elige una opción">
                Selecciona las opciones disponibles para tu plato.
              </SectionHeading>
              <div className="space-y-2">
                {choiceGroups.flatMap((group) =>
                  group.options
                    .filter((option) => option.isActive)
                    .map((option) => {
                      const selected = selectedIds.includes(option.id)
                      return (
                        <motion.button
                          key={option.id}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          aria-pressed={selected}
                          onClick={() => toggleOption(group, option.id)}
                          className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-sm border px-4 py-3 text-left ${
                            selected
                              ? "border-[rgba(79,138,100,0.35)] bg-[rgba(79,138,100,0.14)]"
                              : "border-[#2D2D33] bg-[#212126] hover:border-[#463536]"
                          }`}
                        >
                          <span className="flex items-center gap-3 text-[#ECE8E1]">
                            <span className="flex h-5 w-5 items-center justify-center rounded border border-[#3A3A42]">
                              {selected && <Check className="h-4 w-4 text-[#4F8A64]" />}
                            </span>
                            {group.name}: {option.name}
                          </span>
                          <span className="shrink-0 font-medium text-[#4F8A64]">
                            + {currency.format(Number(option.extraPrice ?? option.price))}
                          </span>
                        </motion.button>
                      )
                    }),
                )}
              </div>
            </section>
          )}

          {addonGroups.length > 0 && (
            <section className="space-y-3">
              <SectionHeading number="3" title="Agrega toppings extra">
                Personaliza tu plato con un adicional.
              </SectionHeading>
              <div className="space-y-2">
                {addonGroups.flatMap((group) =>
                  group.options
                    .filter((option) => option.isActive)
                    .map((option) => {
                      const selected = selectedIds.includes(option.id)
                      return (
                        <motion.button
                          key={option.id}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          aria-pressed={selected}
                          onClick={() => toggleOption(group, option.id)}
                          className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-sm border px-4 py-3 text-left ${
                            selected
                              ? "border-[rgba(79,138,100,0.35)] bg-[rgba(79,138,100,0.14)]"
                              : "border-[#2D2D33] bg-[#212126] hover:border-[#463536]"
                          }`}
                        >
                          <span className="flex items-center gap-3 text-[#ECE8E1]">
                            <span className="flex h-5 w-5 items-center justify-center rounded border border-[#3A3A42]">
                              {selected && <Check className="h-4 w-4 text-[#4F8A64]" />}
                            </span>
                            {option.name}
                          </span>
                          <span className="shrink-0 font-medium text-[#4F8A64]">
                            + {currency.format(Number(option.extraPrice ?? option.price))}
                          </span>
                        </motion.button>
                      )
                    }),
                )}
              </div>
            </section>
          )}

          <section className="space-y-2">
            <SectionHeading number="4" title="Nota para cocina">
              Opcional.
            </SectionHeading>
            <Textarea
              maxLength={250}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Escribe una indicación breve..."
              className="min-h-20 border-[#2D2D33] bg-[#212126] text-base text-[#ECE8E1] placeholder:text-[#9E9890]"
            />
          </section>
        </div>

        <footer className="flex flex-col gap-3 border-t border-[#2D2D33] bg-[#19191D] px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex min-h-[48px] items-center justify-center rounded-sm border border-[#2D2D33] bg-[#212126] sm:justify-start">
            <button
              type="button"
              aria-label="Disminuir cantidad"
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              className="min-h-[48px] min-w-[48px] text-[#9E9890] disabled:opacity-40"
            >
              <Minus className="mx-auto h-4 w-4" />
            </button>
            <span className="min-w-10 text-center font-medium text-[#ECE8E1]">{quantity}</span>
            <button
              type="button"
              aria-label="Aumentar cantidad"
              disabled={quantityLimit !== null && quantity >= quantityLimit}
              onClick={() => setQuantity((current) => current + 1)}
              className="min-h-[48px] min-w-[48px] text-[#9E9890] disabled:opacity-40"
            >
              <Plus className="mx-auto h-4 w-4" />
            </button>
          </div>
          <Button
            type="button"
            disabled={
              (product.trackStock && product.stock_quantity < 1) ||
              quantityLimit === 0
            }
            className="min-h-[52px] w-full justify-between border border-[#A83232] bg-[#A83232] px-4 text-[#ECE8E1] hover:bg-[#922B2B] sm:flex-1"
            onClick={addToCart}
          >
            <span>Agregar · {quantity} {quantity === 1 ? "plato" : "platos"}</span>
            <span className="tabular-nums">{currency.format(unitPrice * quantity)}</span>
          </Button>
        </footer>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}

function SectionHeading({
  number,
  title,
  children,
}: {
  number: string
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-[rgba(168,50,50,0.35)] bg-[rgba(168,50,50,0.14)] text-sm font-semibold text-[#D87F7F]">
        {number}
      </span>
      <div>
        <h3 className="font-display text-base font-semibold uppercase text-[#ECE8E1]">{title}</h3>
        <p className="mt-0.5 text-sm text-[#9E9890]">{children}</p>
      </div>
    </div>
  )
}
