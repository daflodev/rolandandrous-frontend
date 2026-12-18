"use client"

import { useState } from "react"
import { deliveryApi } from "@/lib/api/delivery.api"
import type { DeliveryQuote, DeliveryQuoteInput } from "@/types/delivery"

interface Coordinates {
  latitude: number
  longitude: number
}

function isGeolocationError(error: unknown): error is GeolocationPositionError {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "number"
  )
}

export function useDeliveryQuote() {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null)
  const [quote, setQuote] = useState<DeliveryQuote | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function requestQuote(
    input: DeliveryQuoteInput,
  ): Promise<DeliveryQuote | null> {
    setLoading(true)
    setError("")
    setCoordinates({ latitude: input.latitude, longitude: input.longitude })
    try {
      const result = await deliveryApi.quote(input)
      setQuote(result)
      return result
    } catch (cause) {
      setQuote(null)
      const message =
        cause instanceof Error ? cause.message : "No se pudo calcular el domicilio."
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }

  async function requestCurrentLocation(
    context: Omit<DeliveryQuoteInput, "latitude" | "longitude">,
  ): Promise<DeliveryQuote | null> {
    if (!navigator.geolocation) {
      const message = "Este dispositivo no permite obtener la ubicación actual."
      setError(message)
      return null
    }

    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      })
    }).catch((cause: unknown) => {
      const message = isGeolocationError(cause)
        ? "No se pudo obtener la ubicación. Revisa los permisos del navegador."
        : "No se pudo obtener la ubicación actual."
      setError(message)
      return null
    })
    if (!position) return null

    return requestQuote({
      ...context,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    })
  }

  function clearQuote() {
    setCoordinates(null)
    setQuote(null)
    setError("")
  }

  return {
    coordinates,
    quote,
    loading,
    error,
    requestQuote,
    requestCurrentLocation,
    clearQuote,
  }
}
