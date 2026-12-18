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

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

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
    <div className="min-h-screen bg-[#FAF9F6] pb-24 md:pb-16">
      <section
        aria-label="Categorías del menú"
        className="sticky top-0 z-30 w-full border-b border-[#E7E5E0] bg-white"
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

          <div aria-hidden="true" className="h-5 w-px shrink-0 bg-[#E7E5E0]" />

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
                className="absolute left-0 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border-[#E7E5E0] bg-white p-0 text-zinc-900 shadow-sm md:flex"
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
                className="absolute right-0 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border-[#E7E5E0] bg-white p-0 text-zinc-900 shadow-sm md:flex"
                onClick={() => scrollCategories(1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}

            {canScrollRight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white to-transparent md:hidden"
              />
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-7 pt-8 text-center sm:mb-10 sm:pt-12">
          <p className="mb-3 text-[10px] uppercase tracking-[0.22em] text-rose-700 sm:text-xs">
            Una selección de la casa
          </p>
          <h1 className="font-serif text-4xl font-medium tracking-tight text-zinc-900 sm:text-5xl md:text-6xl">
            Nuestro <span className="text-rose-600">Menú</span>
          </h1>
          <p className="mt-3 text-base text-stone-600 sm:text-lg">
            Sabores preparados al momento con ingredientes seleccionados.
          </p>
        </header>

        {notice && (
          <p
            role="status"
            className="mx-auto mb-5 max-w-2xl rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            {notice}
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mx-auto mb-6 flex max-w-2xl flex-col items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-5 text-center sm:flex-row sm:text-left"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-700" />
            <p className="flex-1 text-sm text-rose-700">{error}</p>
            <Button
              type="button"
              variant="outline"
              className="min-h-[44px] border-stone-200 bg-transparent"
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
                className="flex gap-3 rounded-xl border border-[#E7E5E0] bg-white p-3 shadow-sm sm:flex-col sm:p-4"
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
          <div className="flex flex-col items-center gap-3 py-16 text-stone-600">
            <Utensils className="h-8 w-8 text-rose-700/70" />
            <p>No hay platos disponibles en esta categoría.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex h-full gap-3 rounded-xl border border-[#E7E5E0] bg-white p-3 shadow-sm transition-all duration-300 ease-out hover:border-rose-200 sm:flex-col sm:p-4"
              >
                <div
                  className={`relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E7E5E0] sm:h-auto sm:w-full sm:aspect-[4/3] ${
                    product.imageUrl?.trim() ? "bg-stone-100" : "bg-[#F3F1EC]"
                  }`}
                >
                  {product.imageUrl?.trim() ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 639px) 96px, (max-width: 1023px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Utensils className="h-7 w-7 text-rose-700/60" />
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <p className="mb-1 truncate text-[10px] uppercase tracking-[0.18em] text-rose-700">
                      {product.category?.name ?? "Especialidad"}
                    </p>
                    <h2 className="line-clamp-2 font-serif text-base font-medium text-zinc-900 sm:text-lg">
                      {product.name}
                    </h2>
                    {product.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600 sm:text-sm md:line-clamp-none">
                        {product.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-base font-medium tracking-wide text-rose-700 sm:text-lg">
                      {currency.format(product.price)}
                    </span>
                    <ProductAddButton
                      product={product}
                      className="min-h-[44px] min-w-[44px] border border-rose-200 bg-rose-600 px-3 text-rose-50 hover:border-rose-400/60 hover:bg-rose-500"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {itemCount > 0 && (
        <div className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#E7E5E0] bg-white/95 px-4 pt-3 shadow-[0_-8px_24px_rgba(24,24,27,0.08)] backdrop-blur-md md:inset-x-auto md:bottom-6 md:left-1/2 md:w-full md:max-w-md md:-translate-x-1/2 md:rounded-2xl md:border md:px-0 md:pt-0 md:pb-0 md:shadow-xl">
          <CartSheet>
            <Button
              type="button"
              aria-label={`Abrir carrito con ${itemCount} productos`}
              className="min-h-[56px] w-full justify-between border border-rose-200 bg-white px-4 text-zinc-900 hover:bg-rose-50 md:rounded-2xl"
            >
              <span className="flex items-center gap-2">
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-rose-600 px-2 text-xs text-white">
                  {itemCount}
                </span>
                <span>Ver carrito</span>
              </span>
              <span className="font-serif text-rose-700">{currency.format(subtotal)}</span>
            </Button>
          </CartSheet>
        </div>
      )}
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
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#18181B] shadow-none"
      aria-label="Abrir categorías"
    >
      <LayoutGrid className="h-4 w-4 text-rose-600" />
      <span>Categorías</span>
    </Button>
  )

  return (
    <>
      <div className="md:hidden">
        <Sheet open={drawerOpen} onOpenChange={onDrawerOpenChange}>
          <button
            type="button"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#18181B]"
            onClick={() => onDrawerOpenChange(true)}
            aria-label="Abrir categorías"
          >
            <LayoutGrid className="h-4 w-4 text-rose-600" />
            <span>Categorías</span>
          </button>
          <SheetContent
            side="bottom"
            className="max-h-[82dvh] rounded-t-2xl border-[#E7E5E0] bg-white pb-safe"
          >
            <SheetHeader className="border-b border-[#E7E5E0] px-5 pb-4">
              <SheetTitle className="font-serif text-xl text-zinc-900">
                Explora el menú
              </SheetTitle>
              <SheetDescription className="text-stone-600">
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
            className="w-[min(90vw,540px)] rounded-xl border-[#E7E5E0] bg-white p-4 shadow-lg"
          >
            <div className="mb-3">
              <h2 className="font-serif text-lg text-zinc-900">Todas las categorías</h2>
              <p className="text-sm text-stone-600">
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
      className={`flex min-h-[56px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-200 ${
        selected
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-[#E7E5E0] bg-white text-zinc-900 hover:bg-stone-100"
      }`}
    >
      <span className="min-w-0 truncate text-sm font-medium">{category.name}</span>
      <span
        className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
          selected ? "bg-white text-rose-700" : "bg-stone-100 text-stone-600"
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
    <button
      type="button"
      role="tab"
      data-category-id={id}
      aria-selected={selected}
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
        selected
          ? "bg-[#E11D48] text-white"
          : "text-[#52525B] hover:bg-[#F3F1EC] hover:text-[#18181B]"
      }`}
    >
      {children}
    </button>
  )
}
