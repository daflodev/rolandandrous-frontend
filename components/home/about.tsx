"use client"

import { motion } from "framer-motion"
import { UtensilsCrossed, Clock, Award } from "lucide-react"

export function About() {
  const features = [
    {
      icon: UtensilsCrossed,
      title: "Ingredientes Frescos",
      description: "Selección diaria para cada plato, sin adornos innecesarios.",
    },
    {
      icon: Clock,
      title: "Servicio Ágil",
      description: "Domicilios y recogida con atención directa y sin espera larga.",
    },
    {
      icon: Award,
      title: "Sabor Sin Compromiso",
      description: "Recetas callejeras con carácter, hechas al momento.",
    },
  ]

  return (
    <section className="border-t border-[#2D2D33] bg-[#121214] py-16 sm:py-20 md:py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, amount: 0.15 }}
          className="mb-12 max-w-3xl sm:mb-16"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D87F7F]">Nuestra historia</p>
          <h2 className="font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight text-[#ECE8E1] sm:text-5xl md:text-6xl">
            Sabor con calle
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#9E9890] sm:text-lg">
            Roland and Rous nace en Cartagena para servir comida callejera de verdad: directa, generosa y hecha al momento,
            con recetas que mezclan tradición local y energía moderna.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -4 }}
              className="rounded-sm border border-[#2D2D33] bg-[#19191D] p-6 sm:p-8"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-sm border border-[rgba(168,50,50,0.35)] bg-[rgba(168,50,50,0.14)]">
                <feature.icon className="h-6 w-6 text-[#D87F7F]" />
              </div>
              <h3 className="mb-3 font-display text-xl font-semibold uppercase text-[#ECE8E1]">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-[#9E9890]">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
