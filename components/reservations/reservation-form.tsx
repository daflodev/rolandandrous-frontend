"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { apiRequest } from "@/lib/api/client"

export function ReservationForm() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [submitted, setSubmitted] = useState(false)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [guests, setGuests] = useState("")
  const [time, setTime] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!date || !guests || !time) {
      setError("Selecciona la fecha, la hora y el número de personas.")
      return
    }

    const [hours, minutes] = time.split(":").map(Number)
    const reservationDate = new Date(date)
    reservationDate.setHours(hours, minutes, 0, 0)

    setSaving(true)
    setError("")
    try {
      await apiRequest("/reservations", {
        method: "POST",
        body: JSON.stringify({
          customerName: name,
          phone,
          date: reservationDate.toISOString(),
          guestCount: Number(guests),
        }),
      })
      setSubmitted(true)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo registrar la reserva.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardContent className="p-8">
        {submitted ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">✓</div>
            <h3 className="text-2xl font-bold mb-2 text-primary">¡Reserva Confirmada!</h3>
            <p className="text-muted-foreground">Te contactaremos pronto para confirmar los detalles.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre Completo</Label>
                <Input id="name" placeholder="Tu nombre" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input id="phone" type="tel" placeholder="300 123 4567" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="guests">Número de Personas</Label>
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <SelectItem key={num} value={num.toString()}>
                        {num} {num === 1 ? "persona" : "personas"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="time">Hora</Label>
                <Select value={time} onValueChange={setTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona hora" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      ["11:00", "11:00 AM"],
                      ["12:00", "12:00 PM"],
                      ["13:00", "1:00 PM"],
                      ["14:00", "2:00 PM"],
                      ["18:00", "6:00 PM"],
                      ["19:00", "7:00 PM"],
                      ["20:00", "8:00 PM"],
                      ["21:00", "9:00 PM"],
                    ].map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Fecha</Label>
              <div className="border border-input rounded-lg p-4">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => {
                    const today = new Date()
                    today.setHours(0, 0, 0, 0)
                    return date < today
                  }}
                  className="mx-auto"
                />
              </div>
            </div>

            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" size="lg" disabled={saving}>
              {saving ? "Enviando..." : "Confirmar Reserva"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
