"use client"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { motion, useScroll, useTransform } from "framer-motion"
import { ChevronRight } from "lucide-react"

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })
  const plateY = useTransform(scrollYProgress, [0, 1], [0, 76])
  const cartagenaY = useTransform(scrollYProgress, [0, 1], [0, -26])
  const momentY = useTransform(scrollYProgress, [0, 1], [0, 34])
  const deliveryY = useTransform(scrollYProgress, [0, 1], [0, -18])
  const revealTransition = {
    duration: 0.85,
    delay: 0.12,
    ease: [0.22, 1, 0.36, 1] as const,
  }

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100dvh] items-center overflow-hidden bg-[#121214] px-4 py-24 sm:px-6 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 78% 34%, rgba(168,50,50,0.10), transparent 34%)",
        }}
      />

      <div className="container relative z-10 mx-auto grid items-center gap-12 lg:grid-cols-[1.18fr_0.82fr] lg:gap-16">
        <div className="max-w-4xl">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-[#D87F7F] sm:text-sm"
          >
            Cocina callejera · Cartagena
          </motion.p>

          <h1 className="font-display text-[clamp(4.1rem,13vw,9.5rem)] font-bold uppercase leading-[0.94] tracking-tight text-[#ECE8E1]">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={revealTransition}
                className="block"
              >
                Roland
              </motion.span>
            </span>
            <span className="block overflow-hidden text-[#D87F7F]">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ ...revealTransition, delay: 0.22 }}
                className="block"
              >
                And Rous
              </motion.span>
            </span>
          </h1>

          <div className="mt-7 max-w-xl overflow-hidden sm:mt-9">
            <motion.p
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ ...revealTransition, delay: 0.34 }}
              className="text-base leading-relaxed text-[#9E9890] sm:text-lg"
            >
              Sabores callejeros, ingredientes al momento y ese punto de Cartagena que no se explica: se pide.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.48 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4"
          >
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} transition={{ duration: 0.18 }}>
              <Button
                asChild
                size="lg"
                className="public-shimmer min-h-[44px] w-full rounded-sm border border-[#A83232] bg-[#A83232] px-7 text-sm font-semibold uppercase tracking-[0.08em] text-[#ECE8E1] hover:border-[#922B2B] hover:bg-[#922B2B] hover:text-[#ECE8E1] sm:w-auto"
              >
                <Link href="/menu">
                  Ver la carta
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </motion.div>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-[44px] w-full rounded-sm border-[#3A3A42] bg-transparent px-7 text-sm font-semibold tracking-[0.08em] text-[#ECE8E1] hover:bg-[#212126] hover:text-[#ECE8E1] sm:w-auto"
            >
              <Link href="/pedido">Haz tu pedido</Link>
            </Button>
          </motion.div>
        </div>

        <div className="relative mx-auto w-full max-w-[34rem] lg:mx-0 lg:ml-auto">
          <motion.div style={{ y: plateY }} className="relative aspect-square">
            <div className="absolute inset-[8%] rounded-full border border-[#2D2D33] bg-[#19191D]" />
            <div className="absolute inset-[18%] rounded-full border border-[#463536] bg-[#212126]" />
            <div className="absolute inset-[31%] flex rounded-full border border-[#A83232]/35 bg-[#121214] items-center justify-center">
              <div className="text-center">
                <span className="block font-display text-5xl font-bold tracking-tight text-[#ECE8E1] sm:text-6xl">RR</span>
                <span className="mt-1 block text-[10px] uppercase tracking-[0.28em] text-[#9E9890]">Callejera</span>
              </div>
            </div>

            <motion.div style={{ y: cartagenaY }} className="absolute left-0 top-[12%]">
              <div className="-rotate-2 border border-[#2D2D33] bg-[#19191D] px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#ECE8E1]">
                Cartagena
              </div>
            </motion.div>
            <motion.div style={{ y: momentY }} className="absolute right-[-2%] top-[30%]">
              <div className="rotate-1 border border-[#2D2D33] bg-[#19191D] px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#D87F7F]">
                Hecho al momento
              </div>
            </motion.div>
            <motion.div style={{ y: deliveryY }} className="absolute bottom-[7%] left-[8%]">
              <div className="-rotate-1 border border-[#2D2D33] bg-[#19191D] px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#ECE8E1]">
                Domicilio y recogida
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
