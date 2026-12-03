"use client"

import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet"
import { useEffect } from "react"
import type { LatLngExpression } from "leaflet"

interface DeliveryMapProps {
  coordinates: { latitude: number; longitude: number } | null
  onSelect: (latitude: number, longitude: number) => void
}

function MapClickHandler({ onSelect }: Pick<DeliveryMapProps, "onSelect">) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng)
    },
  })
  return null
}

function MapCenterUpdater({
  coordinates,
}: Pick<DeliveryMapProps, "coordinates">) {
  const map = useMap()
  useEffect(() => {
    if (coordinates) {
      map.setView([coordinates.latitude, coordinates.longitude], 15)
    }
  }, [coordinates, map])
  return null
}

export default function DeliveryMap({
  coordinates,
  onSelect,
}: DeliveryMapProps) {
  const center: LatLngExpression = coordinates
    ? [coordinates.latitude, coordinates.longitude]
    : [4.6097, -74.0817]

  return (
    <MapContainer
      center={center}
      zoom={coordinates ? 15 : 6}
      scrollWheelZoom={false}
      className="h-56 w-full rounded-lg border border-stone-200 sm:h-64"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      <MapCenterUpdater coordinates={coordinates} />
      <MapClickHandler onSelect={onSelect} />
      {coordinates && (
        <CircleMarker
          center={[coordinates.latitude, coordinates.longitude]}
          radius={9}
          pathOptions={{
            color: "#ffffff",
            fillColor: "#e11d48",
            fillOpacity: 0.9,
            weight: 3,
          }}
        />
      )}
    </MapContainer>
  )
}
