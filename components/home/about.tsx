"use client"

import { motion } from "framer-motion"
import { UtensilsCrossed, Clock, Award } from "lucide-react"

export function About() {
  const features = [
    {
      icon: UtensilsCrossed,
      title: "Ingredientes Frescos",
      description: "Seleccionamos los mejores ingredientes para cada platillo",
    },
    {
      icon: Clock,
      title: "Servicio Rápido",
      description: "Domicilios y atención eficiente sin comprometer calidad",
    },
    {
      icon: Award,
      title: "Calidad ",
      description: "Experiencia gastronómica de primer nivel",
    },
  ]

  return (
    <section className="py-24 bg-card/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center mb-16"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">
            Nuestra <span className="text-primary">Historia</span>
          </h2>
          <p className="text-balance text-lg leading-relaxed text-stone-600">
            Roland and Rous nace de la pasión por crear experiencias culinarias memorables. Combinamos recetas
            tradicionales con un toque contemporáneo, ofreciendo desde pizzas artesanales hasta hamburguesas gourmet y
            auténtica comida colombiana.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="rounded-lg border border-stone-200 bg-white p-8 text-center backdrop-blur-md transition-all duration-300 ease-out hover:border-rose-200"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <feature.icon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-3 font-serif text-xl font-medium text-zinc-900">{feature.title}</h3>
              <p className="text-stone-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
