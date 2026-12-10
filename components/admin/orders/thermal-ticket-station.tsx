"use client"

import { useEffect, useRef, useState } from "react"
import { MessageCircle, Printer } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { Button } from "@/components/ui/button"
import { getOrderFulfillmentLabel } from "@/lib/order-utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Order } from "@/types/order"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

type PrintMode = "both" | "kitchen"

export function ThermalTicketStation({
  order,
  open,
  onOpenChange,
  autoPrint = false,
  autoPrintMode = "both",
}: {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  autoPrint?: boolean
  autoPrintMode?: PrintMode
}) {
  const [printMode, setPrintMode] = useState<PrintMode>("both")
  const printedOrderRef = useRef<string | null>(null)

  useEffect(() => {
    if (!open) {
      printedOrderRef.current = null
      return
    }
    if (!autoPrint || !order || printedOrderRef.current === order.id) return
    printedOrderRef.current = order.id
    setPrintMode(autoPrintMode)
    const timer = window.setTimeout(() => window.print(), 400)
    return () => window.clearTimeout(timer)
  }, [autoPrint, autoPrintMode, open, order])

  if (!order) return null

  const deliveryFee = Number(order.deliveryFee)
  const subtotal = Math.max(0, order.total - deliveryFee)
  const customerPhone = order.customerPhone?.replace(/[^\d]/g, "")
  const receiptMessage = [
    `Comprobante Roland & Rous · Pedido #${order.id.slice(0, 8).toUpperCase()}`,
    `Cliente: ${order.customerName ?? "Cliente"}`,
    ...order.items.map(
      (item) =>
        `${item.quantity} x ${item.menuItem?.name ?? item.product?.name ?? "Plato"} — ${currency.format(item.price * item.quantity)}`,
    ),
    `Subtotal: ${currency.format(subtotal)}`,
    `Domicilio: ${currency.format(deliveryFee)}`,
    `Total: ${currency.format(order.total)}`,
  ].join("\n")

  function print(mode: PrintMode) {
    setPrintMode(mode)
    window.setTimeout(() => window.print(), 100)
  }

  function sendReceipt() {
    if (!customerPhone) return
    const url = `https://wa.me/${customerPhone}?text=${encodeURIComponent(receiptMessage)}`
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto border-stone-200 bg-white text-zinc-900 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Vista previa de tirillas</DialogTitle>
          <DialogDescription className="text-stone-600">
            Comanda de cocina y comprobante de cliente, preparados para papel térmico de 80 mm.
          </DialogDescription>
        </DialogHeader>

        <div className="thermal-actions flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            className="min-h-[48px] w-full sm:flex-1"
            onClick={() => print("both")}
          >
            <Printer className="mr-2 h-4 w-4" />
            Imprimir ambas tirillas (80mm)
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-[48px] border-stone-200 bg-transparent sm:flex-1"
            onClick={() => print("kitchen")}
          >
            <Printer className="mr-2 h-4 w-4" />
            Solo Comanda
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!customerPhone}
            className="min-h-[48px] border-stone-200 bg-transparent sm:flex-1"
            onClick={sendReceipt}
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            Enviar comprobante por WhatsApp
          </Button>
        </div>

        <div
          className="thermal-print-root mx-auto w-full max-w-[360px] bg-white p-4 font-mono text-[12px] leading-snug text-black"
          data-print-mode={printMode}
        >
          <KitchenTicket order={order} />
          <div className="cut-line my-4 border-t border-dashed border-black" />
          <CustomerTicket
            order={order}
            deliveryFee={deliveryFee}
            subtotal={subtotal}
          />
        </div>

        <DialogFooter className="thermal-actions">
          <Button
            type="button"
            variant="outline"
            className="min-h-[44px] border-stone-200 bg-transparent"
            onClick={() => onOpenChange(false)}
          >
            Cerrar
          </Button>
        </DialogFooter>

        <style>{`
          @page { size: 80mm auto; margin: 3mm; }
          @media print {
            html, body { width: 80mm !important; min-width: 80mm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
            body * { visibility: hidden !important; }
            .thermal-print-root, .thermal-print-root * { visibility: visible !important; }
            .thermal-print-root { position: fixed !important; inset: 0 auto auto 0 !important; width: 74mm !important; max-width: 74mm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; color: #000 !important; font-size: 10pt !important; }
            .thermal-print-root * { color: #000 !important; background-color: transparent !important; box-shadow: none !important; }
            .thermal-actions { display: none !important; }
            .thermal-print-root[data-print-mode="kitchen"] [data-ticket="customer"] { display: none !important; }
            .thermal-print-root .cut-line { border-top: 1px dashed #000 !important; }
            .thermal-print-root [data-ticket] { break-inside: avoid; }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  )
}

function KitchenTicket({ order }: { order: Order }) {
  return (
    <section data-ticket="kitchen" className="space-y-3">
      <header className="border-b-2 border-black pb-2 text-center">
        <p className="text-lg font-black tracking-wide">COMANDA DE COCINA</p>
        <p className="mt-1 text-xl font-black">
          #{order.id.slice(0, 8).toUpperCase()}
        </p>
        <p className="font-bold">
          {getOrderFulfillmentLabel(order)} ·{" "}
          {new Date(order.createdAt).toLocaleTimeString("es-CO", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </header>
      {order.items.map((item) => (
        <article key={item.id} className="space-y-1 border-b border-black py-2">
          <p className="text-base font-black">
            {item.quantity} × {item.menuItem?.name ?? item.product?.name ?? "Plato"}
          </p>
          {item.modifiers?.removed.map((name) => (
            <p key={`kitchen-removed-${item.id}-${name}`} className="font-black uppercase">
              SIN {name}
            </p>
          ))}
          {item.modifiers?.sauces.length ? (
            <p>SALSAS: {item.modifiers.sauces.join(", ")}</p>
          ) : null}
          {item.modifiers?.addons.length ? (
            <p>EXTRAS: {item.modifiers.addons.map((addon) => addon.name).join(", ")}</p>
          ) : null}
          {item.notes && <p className="font-bold">NOTA: {item.notes}</p>}
        </article>
      ))}
      <div className="flex justify-center pt-1">
        <QRCodeSVG value={order.id} size={92} level="M" />
      </div>
      <p className="text-center text-[10px] font-bold">QR DE ESTADO / DESPACHO</p>
    </section>
  )
}

function CustomerTicket({
  order,
  deliveryFee,
  subtotal,
}: {
  order: Order
  deliveryFee: number
  subtotal: number
}) {
  return (
    <section data-ticket="customer" className="space-y-2">
      <header className="border-b-2 border-black pb-2 text-center">
        <p className="text-lg font-black">ROLAND &amp; ROUS</p>
        <p className="text-sm font-bold">COMPROBANTE DE CLIENTE / FACTURA</p>
        <p className="mt-1 font-bold">
          PEDIDO #{order.id.slice(0, 8).toUpperCase()}
        </p>
      </header>
      <div className="space-y-1">
        <p>Cliente: {order.customerName ?? "Cliente"}</p>
        {order.customerPhone && <p>Teléfono: {order.customerPhone}</p>}
        {order.deliveryAddress && <p>Dirección: {order.deliveryAddress}</p>}
        <p>Tipo: {getOrderFulfillmentLabel(order)}</p>
        {order.deliveryType === "DELIVERY" && order.deliveryDistanceKm !== null && (
          <p>Distancia: {Number(order.deliveryDistanceKm).toFixed(2)} km</p>
        )}
      </div>
      <div className="space-y-2 border-y border-black py-2">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between gap-2">
            <span className="min-w-0">
              {item.quantity} × {item.menuItem?.name ?? item.product?.name ?? "Plato"}
              {item.modifiers?.addons.length
                ? ` · Extras: ${item.modifiers.addons.map((addon) => addon.name).join(", ")}`
                : ""}
            </span>
            <span className="shrink-0">{currency.format(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="space-y-1">
        <div className="flex justify-between gap-2">
          <span>Subtotal</span>
          <span>{currency.format(subtotal)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span>Domicilio</span>
          <span>{currency.format(deliveryFee)}</span>
        </div>
        <div className="flex justify-between gap-2 border-t border-black pt-2 text-base font-black">
          <span>TOTAL</span>
          <span>{currency.format(order.total)}</span>
        </div>
      </div>
      <p className="pt-2 text-center text-[10px]">
        Gracias por elegir Roland &amp; Rous
      </p>
    </section>
  )
}
