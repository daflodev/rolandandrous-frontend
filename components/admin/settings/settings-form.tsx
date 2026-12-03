"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useAdminSettings } from "@/hooks/use-admin-settings"
import type {
  DeliveryRate,
  StoreSettings,
  UpdateSettingsInput,
} from "@/types/settings"

interface SettingsForm {
  name: string
  latitude: string
  longitude: string
  deliveryEnabled: boolean
  maxDeliveryDistanceKm: string
  timezone: string
  whatsappCooldownSeconds: string
  autoPrintTickets: boolean
  deliveryRates: DeliveryRate[]
}

const emptyForm: SettingsForm = {
  name: "Roland and Rous",
  latitude: "",
  longitude: "",
  deliveryEnabled: false,
  maxDeliveryDistanceKm: "",
  timezone: "America/Bogota",
  whatsappCooldownSeconds: "60",
  autoPrintTickets: false,
  deliveryRates: [],
}

function toSettingsForm(
  storeConfig: StoreSettings | null,
  deliveryRates: DeliveryRate[],
): SettingsForm {
  if (!storeConfig) return { ...emptyForm, deliveryRates }
  return {
    name: storeConfig.name,
    latitude: storeConfig.latitude?.toString() ?? "",
    longitude: storeConfig.longitude?.toString() ?? "",
    deliveryEnabled: storeConfig.deliveryEnabled,
    maxDeliveryDistanceKm: storeConfig.maxDeliveryDistanceKm?.toString() ?? "",
    timezone: storeConfig.timezone,
    whatsappCooldownSeconds: String(storeConfig.whatsappCooldownSeconds),
    autoPrintTickets: storeConfig.autoPrintTickets,
    deliveryRates,
  }
}

export function SettingsForm() {
  const { settings, loading, saving, error, update } = useAdminSettings()
  const [form, setForm] = useState<SettingsForm>(emptyForm)
  const [success, setSuccess] = useState("")
  const [validationError, setValidationError] = useState("")

  useEffect(() => {
    if (settings) {
      setForm(toSettingsForm(settings.storeConfig, settings.deliveryRates))
    }
  }, [settings])

  function updateRate(index: number, changes: Partial<DeliveryRate>) {
    setForm((current) => ({
      ...current,
      deliveryRates: current.deliveryRates.map((rate, rateIndex) =>
        rateIndex === index ? { ...rate, ...changes } : rate,
      ),
    }))
  }

  function addRate() {
    setForm((current) => ({
      ...current,
      deliveryRates: [
        ...current.deliveryRates,
        { minDistanceKm: 0, maxDistanceKm: 1, fee: 0, isActive: true },
      ],
    }))
  }

  function removeRate(index: number) {
    setForm((current) => ({
      ...current,
      deliveryRates: current.deliveryRates.filter((_, rateIndex) => rateIndex !== index),
    }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccess("")
    setValidationError("")

    const rates = form.deliveryRates.map((rate) => ({
      minDistanceKm: Number(rate.minDistanceKm),
      maxDistanceKm: Number(rate.maxDistanceKm),
      fee: Number(rate.fee),
      isActive: rate.isActive,
    }))
    const sortedRates = [...rates].sort(
      (left, right) => left.minDistanceKm - right.minDistanceKm,
    )
    for (let index = 0; index < sortedRates.length; index += 1) {
      const current = sortedRates[index]
      const next = sortedRates[index + 1]
      if (current.maxDistanceKm <= current.minDistanceKm) {
        setValidationError("Cada tarifa debe cubrir un rango de distancia positivo.")
        return
      }
      if (next && next.minDistanceKm < current.maxDistanceKm) {
        setValidationError("Los rangos de tarifas no pueden solaparse.")
        return
      }
    }

    const input: UpdateSettingsInput = {
      name: form.name.trim(),
      latitude: form.latitude.trim() ? Number(form.latitude) : null,
      longitude: form.longitude.trim() ? Number(form.longitude) : null,
      deliveryEnabled: form.deliveryEnabled,
      maxDeliveryDistanceKm: form.maxDeliveryDistanceKm.trim()
        ? Number(form.maxDeliveryDistanceKm)
        : null,
      timezone: form.timezone.trim(),
      whatsappCooldownSeconds: Number(form.whatsappCooldownSeconds),
      autoPrintTickets: form.autoPrintTickets,
      deliveryRates: rates,
    }

    try {
      await update(input)
      setSuccess("Configuración guardada.")
    } catch {
      return
    }
  }

  if (loading) {
    return <p className="py-12 text-center text-sm text-stone-600">Cargando configuración...</p>
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-rose-700">
          Operación y entregas
        </p>
        <h1 className="mt-2 font-serif text-3xl text-zinc-900">Configuración</h1>
        <p className="mt-2 text-stone-600">
          Administra el punto de origen, cobertura y tarifas de domicilio.
        </p>
      </header>

      {(error || validationError) && (
        <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {validationError || error}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}
        </p>
      )}

      <form onSubmit={submit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl text-zinc-900">
              Restaurante y cobertura
            </CardTitle>
            <CardDescription className="text-stone-600">
              Las coordenadas del establecimiento se usan para calcular la distancia.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nombre del restaurante">
              <Input
                required
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="min-h-11 border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Zona horaria">
              <Input
                required
                maxLength={80}
                value={form.timezone}
                onChange={(event) => setForm({ ...form, timezone: event.target.value })}
                className="min-h-11 border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Latitud del local">
              <Input
                type="number"
                min="-90"
                max="90"
                step="any"
                value={form.latitude}
                onChange={(event) => setForm({ ...form, latitude: event.target.value })}
                className="min-h-11 border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Longitud del local">
              <Input
                type="number"
                min="-180"
                max="180"
                step="any"
                value={form.longitude}
                onChange={(event) => setForm({ ...form, longitude: event.target.value })}
                className="min-h-11 border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Distancia máxima (km)">
              <Input
                type="number"
                min="0.1"
                step="0.1"
                value={form.maxDeliveryDistanceKm}
                onChange={(event) =>
                  setForm({ ...form, maxDeliveryDistanceKm: event.target.value })
                }
                className="min-h-11 border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Cooldown WhatsApp (segundos)">
              <Input
                required
                type="number"
                min="0"
                max="86400"
                step="1"
                value={form.whatsappCooldownSeconds}
                onChange={(event) =>
                  setForm({ ...form, whatsappCooldownSeconds: event.target.value })
                }
                className="min-h-11 border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <label className="flex min-h-[44px] items-center gap-3 text-sm text-stone-600 sm:col-span-2">
              <Switch
                checked={form.deliveryEnabled}
                onCheckedChange={(checked) =>
                  setForm({ ...form, deliveryEnabled: checked })
                }
              />
              Habilitar domicilios
            </label>
            <label className="flex min-h-[44px] items-center gap-3 text-sm text-stone-600 sm:col-span-2">
              <Switch
                checked={form.autoPrintTickets}
                onCheckedChange={(checked) =>
                  setForm({ ...form, autoPrintTickets: checked })
                }
              />
              Imprimir automáticamente las tirillas al aprobar pedidos
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="font-serif text-xl text-zinc-900">
                Tarifas por distancia
              </CardTitle>
              <CardDescription className="mt-1 text-stone-600">
                Los rangos se expresan en kilómetros y deben ser consecutivos o independientes.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              className="min-h-[44px] border-stone-200 bg-transparent"
              onClick={addRate}
            >
              <Plus className="mr-2 h-4 w-4" />
              Agregar tramo
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {form.deliveryRates.length === 0 ? (
              <p className="rounded-md border border-dashed border-stone-200 p-5 text-center text-sm text-stone-600">
                Aún no hay tarifas configuradas.
              </p>
            ) : (
              form.deliveryRates.map((rate, index) => (
                <div
                  key={rate.id ?? `new-rate-${index}`}
                  className="grid gap-3 rounded-lg border border-stone-200 bg-stone-100 p-3 sm:grid-cols-[1fr_1fr_1fr_auto_auto] sm:items-end"
                >
                  <FormField label="Desde (km)">
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      required
                      value={rate.minDistanceKm}
                      onChange={(event) =>
                        updateRate(index, { minDistanceKm: Number(event.target.value) })
                      }
                      className="min-h-11 border-stone-200 bg-stone-100 text-base"
                    />
                  </FormField>
                  <FormField label="Hasta (km)">
                    <Input
                      type="number"
                      min="0.1"
                      step="0.1"
                      required
                      value={rate.maxDistanceKm}
                      onChange={(event) =>
                        updateRate(index, { maxDistanceKm: Number(event.target.value) })
                      }
                      className="min-h-11 border-stone-200 bg-stone-100 text-base"
                    />
                  </FormField>
                  <FormField label="Tarifa (COP)">
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={rate.fee}
                      onChange={(event) =>
                        updateRate(index, { fee: Number(event.target.value) })
                      }
                      className="min-h-11 border-stone-200 bg-stone-100 text-base"
                    />
                  </FormField>
                  <label className="flex min-h-[44px] items-center gap-2 text-sm text-stone-600">
                    <Switch
                      checked={rate.isActive}
                      onCheckedChange={(checked) =>
                        updateRate(index, { isActive: checked })
                      }
                    />
                    Activa
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={`Eliminar tramo ${index + 1}`}
                    className="min-h-[44px] min-w-[44px] text-rose-700"
                    onClick={() => removeRate(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl text-zinc-900">
              Respuesta automática de WhatsApp
            </CardTitle>
            <CardDescription className="text-stone-600">
              El backend envía un enlace al menú y aplica el cooldown configurado arriba.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="rounded-md border border-stone-200 bg-stone-100 p-4 text-sm leading-relaxed text-stone-600">
              ¡Hola! Consulta nuestro menú aquí:{" "}
              <span className="text-rose-700">
                /menu?phone=[teléfono]
              </span>
            </p>
            <p className="mt-3 text-xs text-stone-500">
              El mensaje no se puede editar desde esta API. Pedido mínimo y envío gratis tampoco están disponibles en el contrato actual del backend.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            type="submit"
            className="min-h-[48px] w-full sm:w-auto"
            disabled={saving}
          >
            {saving ? "Guardando..." : "Guardar configuración"}
          </Button>
        </div>
      </form>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="block space-y-2 text-xs uppercase tracking-[0.15em] text-stone-600">
      {label}
      {children}
    </label>
  )
}
