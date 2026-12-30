"use client"

const categories = [
  "REVOLCÓN",
  "MAÍZ DESGRANADO",
  "PERROS VIOLENTOS",
  "HAMBURGUESAS",
  "SALCHIPAPAS",
  "PIZZETAS",
  "MEGA PICADA",
]

export function Marquee() {
  return (
    <section
      aria-label="Categorías del menú"
      className="relative z-20 -mt-px overflow-hidden border-y border-[#2D2D33] bg-[#19191D] py-3"
    >
      <div className="marquee-track hover:[animation-play-state:paused] flex w-max items-center">
        {[0, 1].map((group) => (
          <div key={group} aria-hidden={group === 1} className="flex shrink-0 items-center">
            {categories.map((category) => (
              <div key={`${group}-${category}`} className="flex shrink-0 items-center">
                <span className="px-5 font-display text-sm font-semibold uppercase tracking-[0.22em] text-[#9E9890] sm:px-8 sm:text-base">
                  {category}
                </span>
                <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#A83232]" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
