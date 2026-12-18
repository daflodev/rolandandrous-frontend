"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Utensils } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductAddButton } from "@/components/menu/product-add-button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/hooks/use-cart"
import { usePublicMenu } from "@/hooks/use-public-menu"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

export function FeaturedDishes() {
  const { allProducts, loading } = usePublicMenu()
  const { notice } = useCart()
  const dishes = allProducts.slice(0, 3)

  return (
    <section className="py-16 sm:py-20 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mb-9 text-center sm:mb-12">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-rose-700">
            Selección de la casa
          </p>
          <h2 className="font-serif text-3xl font-medium text-zinc-900 sm:text-4xl md:text-5xl">
            Platos <span className="text-rose-700">destacados</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-stone-600">
            Especialidades disponibles hoy en nuestro menú.
          </p>
        </div>

        {notice && (
          <p role="status" className="mb-4 text-center text-sm text-amber-700">
            {notice}
          </p>
        )}

        {loading ? (
          <div className="mb-10 grid gap-4 md:grid-cols-3 md:gap-6" aria-label="Cargando especialidades">
            {Array.from({ length: 3 }, (_, index) => (
              <article
                key={`featured-skeleton-${index}`}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white"
              >
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="space-y-3 p-4 sm:p-5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <div className="flex items-center justify-between pt-2">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-11 w-11 rounded-md" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : dishes.length > 0 ? (
          <div className="mb-10 grid gap-4 md:grid-cols-3 md:gap-6">
            {dishes.map((dish) => (
              <article
                key={dish.id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white backdrop-blur-md transition-all duration-300 ease-out hover:border-rose-200"
              >
                <div className="relative flex aspect-[16/10] items-center justify-center bg-stone-100">
                  {dish.imageUrl ? (
                    <Image
                      src={dish.imageUrl}
                      alt={dish.name}
                      fill
                      unoptimized
                      sizes="(max-width: 767px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <Utensils className="h-10 w-10 text-rose-700/50" />
                  )}
                </div>
                <div className="space-y-3 p-4 sm:p-5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-rose-700">
                    {dish.category?.name ?? "Especialidad"}
                  </p>
                  <div>
                    <h3 className="font-serif text-xl text-zinc-900">{dish.name}</h3>
                    {dish.description && (
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-stone-600">
                        {dish.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-serif text-lg text-rose-700">
                      {currency.format(dish.price)}
                    </span>
                    <ProductAddButton product={dish} className="min-h-[44px] min-w-[44px]" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-stone-600">
            No hay platos destacados disponibles en este momento.
          </p>
        )}

        <div className="text-center">
          <Button asChild size="lg" className="min-h-[48px]">
            <Link href="/menu">
              Ver menú completo
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
