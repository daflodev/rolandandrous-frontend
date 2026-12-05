import { Instagram, Phone, MapPin } from "lucide-react"
import Link from "next/link"

export function ClientFooter() {
  return (
    <footer className="border-t border-stone-200 bg-stone-100">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50">
                <span className="font-serif text-lg text-rose-700">RR</span>
              </div>
              <span className="font-serif text-xl font-medium text-zinc-900">Roland and Rous</span>
            </div>
            <p className="text-sm leading-relaxed text-stone-600">Experiencia gastronómica con los mejores sabores.</p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Contacto</h3>
            <div className="space-y-3 text-sm text-stone-600">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                <span>300 8548 502</span>
              </div>
              <div className="flex items-center gap-2">
                <Instagram className="h-4 w-4 text-primary" />
                <span>@rolandandrous</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>Domicilios disponibles</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Horario</h3>
            <div className="space-y-2 text-sm text-stone-600">
              <p>Lunes - Viernes: 11:00 AM - 11:00 PM</p>
              <p>Sábados: 12:00 PM - 12:00 AM</p>
              <p>Domingos: 12:00 PM - 10:00 PM</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-stone-200 pt-8 text-center text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>&copy; {new Date().getFullYear()} Roland and Rous. Todos los derechos reservados.</p>
          <nav aria-label="Enlaces legales">
            <Link
              href="/politica-de-privacidad"
              className="inline-flex min-h-11 items-center justify-center transition-colors hover:text-rose-700"
            >
              Política de privacidad
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
