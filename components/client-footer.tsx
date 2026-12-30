import { Instagram, MessageCircle, Phone, MapPin } from "lucide-react"
import Link from "next/link"

export function ClientFooter() {
  return (
    <footer className="public-footer border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[var(--public-brand-soft-border)] bg-[var(--public-brand-soft)]">
                <span className="public-display text-lg text-[var(--public-brand-soft-text)]">RR</span>
              </div>
              <span className="public-display text-xl font-semibold text-[var(--public-text)]">Roland and Rous</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--public-text-secondary)]">Cocina callejera moderna con sabor de Cartagena.</p>
          </div>

          <div>
            <h3 className="public-display mb-4 font-semibold tracking-wide text-[var(--public-text)]">Contacto</h3>
            <div className="space-y-3 text-sm text-[var(--public-text-secondary)]">
              <a href="tel:+573008548502" className="flex min-h-11 items-center gap-2 transition-colors hover:text-[var(--public-text)]">
                <Phone className="h-4 w-4 text-[var(--public-sage)]" />
                <span>300 8548 502 · Teléfono</span>
              </a>
              <a href="https://wa.me/573008548502" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 transition-colors hover:text-[var(--public-text)]">
                <MessageCircle className="h-4 w-4 text-[var(--public-sage)]" />
                <span>WhatsApp · 300 8548 502</span>
              </a>
              <a href="https://instagram.com/rolandandrous" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2 transition-colors hover:text-[var(--public-text)]">
                <Instagram className="h-4 w-4 text-[var(--public-brand-soft-text)]" />
                <span>@rolandandrous</span>
              </a>
              <div className="flex min-h-11 items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--public-amber)]" />
                <span>Cartagena, Colombia</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="public-display mb-4 font-semibold tracking-wide text-[var(--public-text)]">Horario</h3>
            <div className="space-y-2 text-sm text-[var(--public-text-secondary)]">
              <p>Lunes - Viernes: 11:00 AM - 11:00 PM</p>
              <p>Sábados: 12:00 PM - 12:00 AM</p>
              <p>Domingos: 12:00 PM - 10:00 PM</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-[var(--public-border)] pt-8 text-center text-sm text-[var(--public-text-secondary)] sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>&copy; {new Date().getFullYear()} Roland and Rous. Todos los derechos reservados.</p>
          <nav aria-label="Enlaces legales">
            <Link
              href="/politica-de-privacidad"
              className="inline-flex min-h-11 items-center justify-center transition-colors hover:text-[var(--public-brand-soft-text)]"
            >
              Política de privacidad
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
