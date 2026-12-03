"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { motion } from "framer-motion"
import { ChevronRight } from "lucide-react"

export function Hero() {
  return (
    <section className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 py-12 sm:py-16">
      <div className="absolute inset-0 bg-gradient-to-b from-stone-100/70 via-[#FAF9F6]/85 to-[#FAF9F6]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose-500/40 to-transparent" />

      <div className="container relative z-10 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-4xl text-center"
        >
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="mb-6 sm:mb-8">
            <div className="mb-4 inline-flex items-center gap-3 sm:mb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-200 bg-rose-50 sm:h-16 sm:w-16">
                <span className="font-serif text-xl text-rose-700 sm:text-2xl">RR</span>
              </div>
            </div>
          </motion.div>

          <p className="mb-4 text-[10px] uppercase tracking-[0.22em] text-rose-700 sm:mb-5 sm:text-xs sm:tracking-[0.3em]">Cocina honesta · Ingredientes memorables</p>
          <h1 className="mb-5 text-balance font-serif text-4xl font-medium tracking-tight text-zinc-900 sm:mb-6 sm:text-6xl md:text-8xl">
            Roland <span className="text-rose-600">and</span> Rous
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-balance text-base leading-relaxed text-stone-600 sm:mb-12 sm:text-lg md:text-xl">
            Donde la tradición culinaria se encuentra con la excelencia. Sabores auténticos que cuentan historias.
          </p>

          <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Button asChild size="lg" className="group min-h-12 w-full text-base sm:w-auto sm:text-lg">
              <Link href="/menu">
                Ver Menú
                <ChevronRight className="ml-2 h-5 w-5 transition-opacity duration-300 ease-out group-hover:opacity-80" />
              </Link>
            </Button>
            {/* <Button asChild variant="outline" size="lg" className="text-lg bg-transparent">
              <Link href="/reservas">Reservar Mesa</Link>
            </Button> */}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
