"use client"

import Image from "next/image"
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type WheelEvent as ReactWheelEvent,
} from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Utensils,
} from "lucide-react"
import { CartSheet } from "@/components/cart-sheet"
import { ProductAddButton } from "@/components/menu/product-add-button"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/hooks/use-cart"
import { usePublicMenu } from "@/hooks/use-public-menu"
import {
  getProductQuantityLimit,
  type PublicMenuProduct,
} from "@/types/product"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

function getRestrictionLabels(product: PublicMenuProduct) {
  const labels: string[] = []
  const quantityLimit = getProductQuantityLimit(product)
  const availableFrom = product.availableFrom?.slice(0, 5)
  const availableTo = product.availableTo?.slice(0, 5)

  if (quantityLimit !== null) labels.push(`Máx. ${quantityLimit}`)
  if (!product.deliveryAvailable) labels.push("Solo recogida")
  if (availableFrom && availableTo) {
    labels.push(`Horario ${availableFrom}–${availableTo}`)
  } else if (availableFrom) {
    labels.push(`Desde ${availableFrom}`)
  } else if (availableTo) {
    labels.push(`Hasta ${availableTo}`)
  }

  return labels
}

export function MenuContent() {
  const {
    products,
    allProducts,
    categories,
    selectedCategoryId,
    setSelectedCategoryId,
    loading,
    error,
    refresh,
  } = usePublicMenu()
  const { itemCount, subtotal, notice } = useCart()
  const categoryScrollerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)
  const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false)
  const [categoryPopoverOpen, setCategoryPopoverOpen] = useState(false)

  const productCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const product of allProducts) {
      counts.set(product.categoryId, (counts.get(product.categoryId) ?? 0) + 1)
    }
    return counts
  }, [allProducts])

  const updateScrollAvailability = useCallback(() => {
    const scroller = categoryScrollerRef.current
    if (!scroller) return
    const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth
    setCanScrollLeft(scroller.scrollLeft > 8)
    setCanScrollRight(maxScrollLeft - scroller.scrollLeft > 8)
  }, [])

  const centerSelectedCategory = useCallback(() => {
    const scroller = categoryScrollerRef.current
    if (!scroller) return
    const selectedPill = scroller.querySelector<HTMLElement>(
      `[data-category-id="${CSS.escape(selectedCategoryId)}"]`,
    )
    selectedPill?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    })
  }, [selectedCategoryId])

  useEffect(() => {
    updateScrollAvailability()
    window.addEventListener("resize", updateScrollAvailability)
    return () => window.removeEventListener("resize", updateScrollAvailability)
  }, [categories.length, loading, updateScrollAvailability])

  useEffect(() => {
    const scroller = categoryScrollerRef.current
    if (!scroller) return
    const handleWheel = (event: globalThis.WheelEvent) => {
      if (event.deltaY === 0) return
      event.preventDefault()
    }
    scroller.addEventListener("wheel", handleWheel, { passive: false })
    return () => scroller.removeEventListener("wheel", handleWheel)
  }, [categories.length])

  useEffect(() => {
    centerSelectedCategory()
    window.addEventListener("resize", centerSelectedCategory)
    return () => window.removeEventListener("resize", centerSelectedCategory)
  }, [categories.length, centerSelectedCategory])

  function chooseCategory(categoryId: string) {
    setSelectedCategoryId(categoryId)
    setCategoryDrawerOpen(false)
    setCategoryPopoverOpen(false)
  }

  function scrollCategories(direction: -1 | 1) {
    categoryScrollerRef.current?.scrollBy({
      left: direction * 320,
      behavior: "smooth",
    })
  }

  function handleWheel(event: ReactWheelEvent<HTMLDivElement>) {
    if (event.deltaY !== 0) {
      event.currentTarget.scrollLeft += event.deltaY
    }
  }

  const categoryOptions = [
    { id: "all", name: "Todos", count: allProducts.length },
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      count: productCounts.get(category.id) ?? 0,
    })),
  ]

  return (
    <div className="min-h-screen bg-[#121214] pb-24 md:pb-16">
      <section
        aria-label="Categorías del menú"
        className="sticky top-0 z-30 w-full border-b border-[#2D2D33] bg-[#19191D]"
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-start gap-2 px-3 sm:px-6">
          <CategoryPicker
            categoryOptions={categoryOptions}
            selectedCategoryId={selectedCategoryId}
            onSelect={chooseCategory}
            drawerOpen={categoryDrawerOpen}
            onDrawerOpenChange={setCategoryDrawerOpen}
            popoverOpen={categoryPopoverOpen}
            onPopoverOpenChange={setCategoryPopoverOpen}
          />

          <div aria-hidden="true" className="h-5 w-px shrink-0 bg-[#2D2D33]" />

          <div className="relative flex min-w-0 flex-1 items-center">
            <div
              ref={categoryScrollerRef}
              role="tablist"
              aria-label="Categorías disponibles"
              onWheel={handleWheel}
              onScroll={updateScrollAvailability}
              className="no-scrollbar flex w-full items-center justify-start gap-1.5 overflow-x-auto whitespace-nowrap py-1 scroll-smooth"
            >
              {categoryOptions.map((category) => (
                <CategoryPill
                  key={category.id}
                  id={category.id}
                  selected={selectedCategoryId === category.id}
                  onClick={() => chooseCategory(category.id)}
                >
                  {category.name}
                </CategoryPill>
              ))}
            </div>

            {canScrollLeft && (
              <Button
                type="button"
                variant="outline"
                aria-label="Desplazar categorías a la izquierda"
                className="absolute left-0 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-[#2D2D33] bg-[#212126] p-0 text-[#ECE8E1] md:flex"
                onClick={() => scrollCategories(-1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}

            {canScrollRight && (
              <Button
                type="button"
                variant="outline"
                aria-label="Desplazar categorías a la derecha"
                className="absolute right-0 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-[#2D2D33] bg-[#212126] p-0 text-[#ECE8E1] md:flex"
                onClick={() => scrollCategories(1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}

            {canScrollRight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#19191D] to-transparent md:hidden"
              />
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-7 pt-8 sm:mb-10 sm:pt-12">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D87F7F] sm:text-xs">
            Una selección de la casa
          </p>
          <h1 className="font-display text-5xl font-bold uppercase leading-[0.94] tracking-tight text-[#ECE8E1] sm:text-6xl md:text-7xl">
            Nuestro menú
          </h1>
          <p className="mt-3 max-w-xl text-base text-[#9E9890] sm:text-lg">
            Sabores preparados al momento con ingredientes seleccionados.
          </p>
        </header>

        {notice && (
          <p
            role="status"
            className="mx-auto mb-5 max-w-2xl rounded-sm border border-[rgba(184,134,59,0.35)] bg-[rgba(184,134,59,0.14)] px-4 py-3 text-sm text-[#B8863B]"
          >
            {notice}
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mx-auto mb-6 flex max-w-2xl flex-col items-center gap-3 rounded-sm border border-[rgba(168,50,50,0.35)] bg-[rgba(168,50,50,0.14)] p-5 text-center sm:flex-row sm:text-left"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-[#D87F7F]" />
            <p className="flex-1 text-sm text-[#D87F7F]">{error}</p>
            <Button
              type="button"
              variant="outline"
              className="min-h-[44px] border-[#2D2D33] bg-transparent text-[#ECE8E1] hover:bg-[#212126]"
              onClick={() => void refresh()}
            >
              Reintentar
            </Button>
          </div>
        )}

        {loading ? (
          <div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3"
            aria-label="Cargando menú"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <article
                key={`menu-skeleton-${index}`}
                className="flex gap-3 rounded-sm border border-[#2D2D33] bg-[#19191D] p-3 sm:flex-col sm:p-4"
              >
                <Skeleton className="h-24 w-24 shrink-0 rounded-lg sm:aspect-[4/3] sm:h-auto sm:w-full" />
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-11 w-11 rounded-md" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : !error && products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-[#9E9890]">
            <Utensils className="h-8 w-8 text-[#5A5550]" />
            <p>No hay platos disponibles en esta categoría.</p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
            {products.map((product, index) => {
              const restrictions = getRestrictionLabels(product)
              return (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{
                  duration: 0.28,
                  delay: index * 0.035,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -2 }}
                className="group flex h-full gap-3 rounded-sm border border-[#2D2D33] bg-[#19191D] p-3 hover:border-[rgba(168,50,50,0.45)] sm:flex-col sm:p-4"
              >
                <div
                  className={`relative h-24 w-24 shrink-0 overflow-hidden rounded-sm border border-[#2D2D33] sm:h-auto sm:w-full sm:aspect-[4/3] ${
                    product.imageUrl?.trim() ? "bg-[#212126]" : "bg-[#212126]"
                  }`}
                  style={
                    product.imageUrl?.trim()
                      ? undefined
                      : {
                          backgroundImage:
                            "radial-gradient(rgba(236,232,225,0.035) 1px, transparent 1px)",
                          backgroundSize: "8px 8px",
                        }
                  }
                >
                  {product.imageUrl?.trim() ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 639px) 96px, (max-width: 1023px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-[#5A5550]">
                      <Utensils className="h-7 w-7" strokeWidth={1.5} />
                      <span className="text-[9px] uppercase tracking-[0.16em] text-[#9E9890]">
                        {product.category?.name ?? "Especialidad"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <p className="mb-1 truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D87F7F]">
                      {product.category?.name ?? "Especialidad"}
                    </p>
                    <h2 className="line-clamp-2 font-display text-lg font-semibold uppercase text-[#ECE8E1] sm:text-xl">
                      {product.name}
                    </h2>
                    {product.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9E9890] sm:text-sm md:line-clamp-none">
                        {product.description}
                      </p>
                    )}
                  </div>

                  {restrictions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {restrictions.map((restriction) => (
                        <span
                          key={restriction}
                          className="rounded-sm border border-[#3A3A42] bg-[#212126] px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#9E9890]"
                        >
                          {restriction}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-base font-bold tabular-nums text-[#ECE8E1] sm:text-lg">
                      {currency.format(product.price)}
                    </span>
                    <ProductAddButton
                      product={product}
                      className="min-h-[44px] border border-[#A83232] bg-[#A83232] px-3 text-[#ECE8E1] hover:border-[#922B2B] hover:bg-[#922B2B]"
                    />
                  </div>
                </div>
              </motion.article>
              )
            })}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      <AnimatePresence initial={false}>
      {itemCount > 0 && (
        <motion.div
          key="floating-cart"
          initial={{ opacity: 0, y: 72 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 72 }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(168,50,50,0.45)] bg-[#19191D]/95 px-4 pt-3 backdrop-blur-md md:inset-x-auto md:bottom-6 md:left-1/2 md:w-full md:max-w-md md:-translate-x-1/2 md:rounded-sm md:border md:px-0 md:pt-0 md:pb-0"
        >
          <CartSheet>
            <Button
              type="button"
              aria-label={`Abrir carrito con ${itemCount} productos`}
              className="min-h-[56px] w-full justify-between border border-[#A83232] bg-[#A83232] px-4 text-[#ECE8E1] hover:bg-[#922B2B] md:rounded-sm"
            >
              <span className="flex items-center gap-2">
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#212126] px-2 text-xs text-[#ECE8E1]">
                  {itemCount}
                </span>
                <span className="font-display uppercase tracking-[0.08em]">Ver pedido</span>
              </span>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={subtotal}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="font-sans font-bold tabular-nums text-[#ECE8E1]"
                >
                  {currency.format(subtotal)}
                </motion.span>
              </AnimatePresence>
            </Button>
          </CartSheet>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  )
}

function CategoryPicker({
  categoryOptions,
  selectedCategoryId,
  onSelect,
  drawerOpen,
  onDrawerOpenChange,
  popoverOpen,
  onPopoverOpenChange,
}: {
  categoryOptions: Array<{ id: string; name: string; count: number }>
  selectedCategoryId: string
  onSelect: (id: string) => void
  drawerOpen: boolean
  onDrawerOpenChange: (open: boolean) => void
  popoverOpen: boolean
  onPopoverOpenChange: (open: boolean) => void
}) {
  const trigger = (
    <Button
      type="button"
      variant="outline"
      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-sm border border-[#2D2D33] bg-[#212126] px-3 py-1.5 text-xs font-semibold text-[#ECE8E1] shadow-none"
      aria-label="Abrir categorías"
    >
      <LayoutGrid className="h-4 w-4 text-[#D87F7F]" />
      <span>Categorías</span>
    </Button>
  )

  return (
    <>
      <div className="md:hidden">
        <Sheet open={drawerOpen} onOpenChange={onDrawerOpenChange}>
          <button
            type="button"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-sm border border-[#2D2D33] bg-[#212126] px-3 py-1.5 text-xs font-semibold text-[#ECE8E1]"
            onClick={() => onDrawerOpenChange(true)}
            aria-label="Abrir categorías"
          >
            <LayoutGrid className="h-4 w-4 text-[#D87F7F]" />
            <span>Categorías</span>
          </button>
          <SheetContent
            side="bottom"
            className="max-h-[82dvh] rounded-t-sm border-[#2D2D33] bg-[#19191D] pb-safe"
          >
            <SheetHeader className="border-b border-[#2D2D33] px-5 pb-4">
              <SheetTitle className="font-display text-xl uppercase text-[#ECE8E1]">
                Explora el menú
              </SheetTitle>
              <SheetDescription className="text-[#9E9890]">
                Elige una categoría para ver sus platos.
              </SheetDescription>
            </SheetHeader>
            <div className="no-scrollbar grid grid-cols-2 gap-2 overflow-y-auto p-4 sm:grid-cols-3">
              {categoryOptions.map((category) => (
                <CategoryOption
                  key={category.id}
                  category={category}
                  selected={category.id === selectedCategoryId}
                  onSelect={() => onSelect(category.id)}
                />
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="hidden md:block">
        <Popover open={popoverOpen} onOpenChange={onPopoverOpenChange}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent
            align="start"
            sideOffset={10}
            className="w-[min(90vw,540px)] rounded-sm border-[#2D2D33] bg-[#19191D] p-4"
          >
            <div className="mb-3">
              <h2 className="font-display text-lg uppercase text-[#ECE8E1]">Todas las categorías</h2>
              <p className="text-sm text-[#9E9890]">
                {categoryOptions.length - 1} secciones para explorar
              </p>
            </div>
            <div className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
              {categoryOptions.map((category) => (
                <CategoryOption
                  key={category.id}
                  category={category}
                  selected={category.id === selectedCategoryId}
                  onSelect={() => onSelect(category.id)}
                />
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </>
  )
}

function CategoryOption({
  category,
  selected,
  onSelect,
}: {
  category: { id: string; name: string; count: number }
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex min-h-[56px] items-center justify-between gap-2 rounded-sm border px-3 py-2 text-left transition-colors duration-200 ${
        selected
          ? "border-[rgba(168,50,50,0.35)] bg-[rgba(168,50,50,0.14)] text-[#D87F7F]"
          : "border-[#2D2D33] bg-[#212126] text-[#ECE8E1] hover:border-[#463536]"
      }`}
    >
      <span className="min-w-0 truncate text-sm font-medium">{category.name}</span>
      <span
        className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
          selected ? "bg-[#A83232] text-[#ECE8E1]" : "bg-[#19191D] text-[#9E9890]"
        }`}
      >
        {category.count}
      </span>
    </button>
  )
}

function CategoryPill({
  id,
  selected,
  onClick,
  children,
}: {
  id: string
  selected: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <motion.button
      type="button"
      role="tab"
      data-category-id={id}
      aria-selected={selected}
      onClick={onClick}
      className={`relative min-h-[44px] shrink-0 overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide ${
        selected
          ? "text-[#ECE8E1]"
          : "text-[#9E9890] hover:bg-[#212126] hover:text-[#ECE8E1]"
      }`}
    >
      {selected && (
        <motion.span
          layoutId="active-category-indicator"
          transition={{ type: "spring", stiffness: 500, damping: 38, mass: 0.8 }}
          className="absolute inset-0 rounded-full bg-[#A83232]"
        />
      )}
      <span className="relative z-10">{children}</span>
    </motion.button>
  )
}
