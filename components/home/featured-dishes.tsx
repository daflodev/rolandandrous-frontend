"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Utensils } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductAddButton } from "@/components/menu/product-add-button"
import { Skeleton } from "@/components/ui/skeleton"
import { motion } from "framer-motion"
import { useCart } from "@/hooks/use-cart"
import { usePublicMenu } from "@/hooks/use-public-menu"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
}

export function FeaturedDishes() {
  const { allProducts, loading } = usePublicMenu()
  const { notice } = useCart()
  const dishes = allProducts.slice(0, 3)

  return (
    <section className="border-t border-[#2D2D33] bg-[#121214] py-16 sm:py-20 md:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={containerVariants}
        className="container mx-auto px-4"
      >
        <motion.div variants={itemVariants} className="mb-9 max-w-2xl sm:mb-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D87F7F]">
            Selección de la casa
          </p>
          <h2 className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-[#ECE8E1] sm:text-5xl md:text-6xl">
            Platos destacados
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9E9890]">
            Especialidades disponibles hoy en nuestro menú.
          </p>
        </motion.div>

        {notice && (
          <p role="status" className="mb-4 rounded-sm border border-[rgba(184,134,59,0.35)] bg-[rgba(184,134,59,0.14)] px-4 py-3 text-sm text-[#B8863B]">
            {notice}
          </p>
        )}

        {loading ? (
          <motion.div
            variants={containerVariants}
            className="mb-10 grid gap-4 md:grid-cols-3 md:gap-6"
            aria-label="Cargando especialidades"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <motion.article
                key={`featured-skeleton-${index}`}
                variants={itemVariants}
                className="overflow-hidden rounded-sm border border-[#2D2D33] bg-[#19191D]"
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
              </motion.article>
            ))}
          </motion.div>
        ) : dishes.length > 0 ? (
          <motion.div variants={containerVariants} className="mb-10 grid gap-4 md:grid-cols-3 md:gap-6">
            {dishes.map((dish) => (
              <motion.article
                key={dish.id}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden rounded-sm border border-[#2D2D33] bg-[#19191D] hover:border-[#463536]"
              >
                <div className="relative flex aspect-[16/10] items-center justify-center bg-[#212126]">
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
                    <div className="flex flex-col items-center gap-2 text-[#9E9890]">
                      <Utensils className="h-9 w-9" aria-hidden="true" />
                      <span className="text-[10px] uppercase tracking-[0.2em]">Sin imagen</span>
                    </div>
                  )}
                </div>
                <div className="space-y-3 p-4 sm:p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D87F7F]">
                    {dish.category?.name ?? "Especialidad"}
                  </p>
                  <div>
                    <h3 className="font-display text-xl font-semibold uppercase text-[#ECE8E1]">{dish.name}</h3>
                    {dish.description && (
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#9E9890]">
                        {dish.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-sans text-lg font-semibold text-[#D87F7F]">
                      {currency.format(dish.price)}
                    </span>
                    <ProductAddButton product={dish} className="min-h-[44px] min-w-[44px]" />
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        ) : (
          <p className="py-10 text-center text-sm text-[#9E9890]">
            No hay platos destacados disponibles en este momento.
          </p>
        )}

        <motion.div variants={itemVariants} className="text-center">
          <Button
            asChild
            size="lg"
            className="public-shimmer min-h-[44px] rounded-sm border border-[#A83232] bg-[#A83232] text-[#ECE8E1] hover:bg-[#922B2B] hover:text-[#ECE8E1]"
          >
            <Link href="/menu">
              Ver menú completo
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </section>
  )
}
