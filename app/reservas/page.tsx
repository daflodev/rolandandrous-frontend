import { ClientHeader } from "@/components/client-header"
import { ClientFooter } from "@/components/client-footer"
import { ReservationForm } from "@/components/reservations/reservation-form"

export default function ReservasPage() {
  return (
    <div className="min-h-screen">
      <ClientHeader />
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <p className="mb-4 text-center text-xs uppercase tracking-[0.25em] text-rose-700">Hospitalidad, a su tiempo</p>
          <h1 className="mb-4 text-center font-serif text-5xl font-medium tracking-tight text-zinc-900">Reserva tu Mesa</h1>
          <p className="mb-12 text-center text-lg text-stone-600">
            Garantiza tu lugar en Roland and Rous. Selecciona fecha, hora y número de personas.
          </p>
          <ReservationForm />
        </div>
      </main>
      <ClientFooter />
    </div>
  )
}
