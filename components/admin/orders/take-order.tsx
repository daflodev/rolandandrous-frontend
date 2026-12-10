"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import {
  Check,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Utensils,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useMenu } from "@/hooks/use-menu"
import { ordersApi } from "@/lib/api/orders.api"
import type { DeliveryType } from "@/types/delivery"
import type { CreateOrderInput, Order } from "@/types/order"
import type { ModifierGroup } from "@/types/modifier"
import type { Product } from "@/types/product"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

interface DraftOrderItem {
  key: string
  product: Product
  quantity: number
  unitPrice: number
  removedOptionIds: string[]
  selectedOptionIds: string[]
  modifiers: {
    removed: string[]
    sauces: string[]
    addons: Array<{ id: string; name: string; price: number }>
  }
  notes: string
}

type OnPremiseDeliveryType = Exclude<DeliveryType, "DELIVERY">

function normalizeCustomerPhone(phone: string): string | null {
  if (!phone.trim()) return null
  const digits = phone.replace(/\D/g, "")
  const localPhone =
    digits.length === 12 && digits.startsWith("57") ? digits.slice(2) : digits
  return /^3\d{9}$/.test(localPhone) ? localPhone : null
}

export function TakeOrder() {
  const { allProducts, categories, loading, error } = useMenu()
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [items, setItems] = useState<DraftOrderItem[]>([])
  const [productToCustomize, setProductToCustomize] = useState<Product | null>(null)
  const [removedOptionIds, setRemovedOptionIds] = useState<string[]>([])
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([])
  const [itemNotes, setItemNotes] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [deliveryType, setDeliveryType] =
    useState<OnPremiseDeliveryType>("DINE_IN")
  const [tableNumber, setTableNumber] = useState("")
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [orderError, setOrderError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null)
  const [confirmationPhone, setConfirmationPhone] = useState("")

  const products = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es-CO")
    return allProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.categoryId === selectedCategory
      const matchesSearch =
        !query ||
        product.name.toLocaleLowerCase("es-CO").includes(query) ||
        product.description?.toLocaleLowerCase("es-CO").includes(query)
      return matchesCategory && matchesSearch && product.isActive && !product.isDeleted
    })
  }, [allProducts, search, selectedCategory])

  const groups = productToCustomize?.modifierGroups ?? []
  const selectedAddons = useMemo(
    () =>
      groups
        .filter((group) => group.type === "ADDON")
        .flatMap((group) =>
          group.options
            .filter(
              (option) =>
                option.isActive && selectedOptionIds.includes(option.id),
            )
            .map((option) => ({
              id: option.id,
              name: option.name,
              price: Number(option.price),
            })),
        ),
    [groups, selectedOptionIds],
  )
  const itemSubtotal = items.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  )
  const canAddProduct = groups.every((group) => {
    const options = group.options.filter((option) => option.isActive)
    const count =
      group.type === "EXCLUSION"
        ? options.filter((option) => removedOptionIds.includes(option.id)).length
        : options.filter((option) => selectedOptionIds.includes(option.id)).length
    return (
      count >= group.minSelect &&
      (group.maxSelect === null || count <= group.maxSelect)
    )
  })
  const existingProductQuantity = productToCustomize
    ? items
        .filter((item) => item.product.id === productToCustomize.id)
        .reduce((total, item) => total + item.quantity, 0)
    : 0
  const remainingProductQuantity = productToCustomize
    ? Math.max(
        0,
        Math.min(
          productToCustomize.maxQuantityPerOrder,
          productToCustomize.stock,
        ) - existingProductQuantity,
      )
    : 0

  useEffect(() => {
    if (!productToCustomize) return
    const productGroups = productToCustomize.modifierGroups ?? []
    setRemovedOptionIds([])
    setSelectedOptionIds(
      productGroups
        .filter((group) => group.type !== "EXCLUSION")
        .flatMap((group) =>
          group.options
            .filter((option) => option.isActive && option.isDefault)
            .map((option) => option.id),
        ),
    )
    setItemNotes("")
    setQuantity(1)
  }, [productToCustomize])

  function openCustomizer(product: Product) {
    setProductToCustomize(product)
  }

  function toggleSelectedOption(group: ModifierGroup, optionId: string) {
    setSelectedOptionIds((current) => {
      if (current.includes(optionId)) {
        return current.filter((id) => id !== optionId)
      }
      const optionsInGroup = group.options.map((option) => option.id)
      const selectedInGroup = current.filter((id) => optionsInGroup.includes(id))
      if (group.maxSelect === 1) {
        return [...current.filter((id) => !optionsInGroup.includes(id)), optionId]
      }
      if (
        group.maxSelect !== null &&
        selectedInGroup.length >= group.maxSelect
      ) {
        return current
      }
      return [...current, optionId]
    })
  }

  function addCustomizedProduct() {
    if (!productToCustomize || !canAddProduct) return
    const product = productToCustomize
    if (quantity > remainingProductQuantity) {
      setOrderError(
        `La cantidad total de ${product.name} supera el máximo disponible para este pedido.`,
      )
      return
    }
    const activeOptions = groups.flatMap((group) =>
      group.options.filter((option) => option.isActive),
    )
    const line: DraftOrderItem = {
      key: `${product.id}-${Date.now()}-${Math.random()}`,
      product,
      quantity,
      unitPrice:
        product.price +
        selectedAddons.reduce((total, addon) => total + addon.price, 0),
      removedOptionIds,
      selectedOptionIds,
      modifiers: {
        removed: activeOptions
          .filter(
            (option) =>
              removedOptionIds.includes(option.id) &&
              groups.find((group) => group.id === option.groupId)?.type ===
                "EXCLUSION",
          )
          .map((option) => option.name),
        sauces: groups
          .filter((group) => group.type === "SAUCE")
          .flatMap((group) =>
            group.options
              .filter((option) => selectedOptionIds.includes(option.id))
              .map((option) => option.name),
          ),
        addons: selectedAddons,
      },
      notes: itemNotes.trim(),
    }

    setItems((current) => [...current, line])
    setProductToCustomize(null)
    setOrderError("")
  }

  function updateQuantity(key: string, nextQuantity: number) {
    setItems((current) => {
      if (nextQuantity < 1) {
        return current.filter((item) => item.key !== key)
      }

      const target = current.find((item) => item.key === key)
      if (!target) return current
      const otherQuantity = current
        .filter((item) => item.product.id === target.product.id && item.key !== key)
        .reduce((total, item) => total + item.quantity, 0)
      const maxQuantity = Math.max(
        1,
        Math.min(
          target.product.maxQuantityPerOrder,
          target.product.stock,
        ) - otherQuantity,
      )

      return current.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(nextQuantity, maxQuantity) }
          : item,
      )
    })
  }

  async function submitOrder() {
    if (submitting) return
    if (!items.length) {
      setOrderError("Agrega al menos un producto al pedido.")
      return
    }

    const normalizedPhone = normalizeCustomerPhone(customerPhone)
    if (customerPhone.trim() && !normalizedPhone) {
      setOrderError("Ingresa un WhatsApp colombiano válido de 10 dígitos que empiece por 3.")
      return
    }

    const input: CreateOrderInput = {
      customerName: customerName.trim() || "Cliente",
      customerPhone: normalizedPhone,
      deliveryType,
      tableNumber:
        deliveryType === "DINE_IN" ? tableNumber.trim() || null : null,
      items: items.map((item) => ({
        menuItemId: item.product.id,
        quantity: item.quantity,
        removedOptionIds: item.removedOptionIds,
        selectedOptionIds: item.selectedOptionIds,
        notes: item.notes || undefined,
      })),
    }

    setSubmitting(true)
    setOrderError("")
    try {
      const result = await ordersApi.create(input)
      setCreatedOrder(result)
      setConfirmationPhone(normalizedPhone ?? "")
      setItems([])
      setCustomerName("")
      setCustomerPhone("")
      setTableNumber("")
      setDeliveryType("DINE_IN")
    } catch (cause) {
      setOrderError(
        cause instanceof Error
          ? cause.message
          : "No se pudo registrar el pedido. Inténtalo nuevamente.",
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
            Servicio en sitio
          </p>
          <h1 className="mt-1 font-serif text-3xl text-zinc-900">
            Tomar Pedido (Mesero)
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Busca productos, personalízalos y envía la orden directamente a cocina.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm text-stone-600">
          <ShoppingBag className="h-4 w-4 text-rose-700" />
          {items.reduce((count, item) => count + item.quantity, 0)} productos
        </div>
      </header>

      {createdOrder && (
        <section
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">
                Pedido #{createdOrder.orderNumber ?? createdOrder.id.slice(0, 8)} registrado
              </p>
              <p className="mt-1 text-sm">
                {confirmationPhone
                  ? `Se solicitó la confirmación por WhatsApp a ${confirmationPhone}.`
                  : "Registrado sin WhatsApp; no se envió confirmación al cliente."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 border-emerald-300 bg-white"
            onClick={() => setCreatedOrder(null)}
          >
            Siguiente pedido
          </Button>
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar plato o bebida..."
              aria-label="Buscar productos del menú"
              className="min-h-12 w-full rounded-lg border border-stone-200 bg-white pl-10 pr-4 text-base text-zinc-900 outline-none focus:border-rose-500/50"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            <CategoryButton
              active={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
            >
              Todas
            </CategoryButton>
            {categories.map((category) => (
              <CategoryButton
                key={category.id}
                active={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </CategoryButton>
            ))}
          </div>

          {loading ? (
            <p className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
              Cargando menú...
            </p>
          ) : error ? (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              {error}
            </p>
          ) : products.length ? (
            <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {products.map((product) => {
                const quantityInOrder = items
                  .filter((item) => item.product.id === product.id)
                  .reduce((total, item) => total + item.quantity, 0)
                const remainingQuantity =
                  Math.min(product.maxQuantityPerOrder, product.stock) -
                  quantityInOrder

                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={remainingQuantity < 1}
                    onClick={() => openCustomizer(product)}
                    className="flex min-h-28 flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 text-left transition-colors hover:border-rose-200 hover:bg-rose-50/40 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>
                      <span className="block font-medium text-zinc-900">
                        {product.name}
                      </span>
                      {product.category?.name && (
                        <span className="mt-1 block text-xs text-stone-600">
                          {product.category.name}
                        </span>
                      )}
                    </span>
                    <span className="mt-4 flex items-center justify-between gap-2">
                      <span className="font-semibold text-rose-700">
                        {currency.format(product.price)}
                      </span>
                      <span className="text-xs text-stone-600">
                        {product.stock < 1
                          ? "Agotado"
                          : remainingQuantity < 1
                            ? "Máximo en pedido"
                            : `Disponible ${remainingQuantity}`}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
              No hay productos que coincidan con la búsqueda.
            </p>
          )}
        </section>

        <aside className="h-fit space-y-5 rounded-xl border border-stone-200 bg-white p-4 sm:p-5 xl:sticky xl:top-4">
          <div>
            <h2 className="font-serif text-xl text-zinc-900">Pedido actual</h2>
            {items.length ? (
              <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                {items.map((item) => {
                  const otherQuantity = items
                    .filter(
                      (other) =>
                        other.product.id === item.product.id &&
                        other.key !== item.key,
                    )
                    .reduce((total, other) => total + other.quantity, 0)
                  const maxQuantity = Math.max(
                    0,
                    Math.min(
                      item.product.maxQuantityPerOrder,
                      item.product.stock,
                    ) - otherQuantity,
                  )

                  return (
                    <article
                      key={item.key}
                      className="border-b border-stone-200 pb-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium text-zinc-900">
                            {item.product.name}
                          </p>
                          <p className="mt-1 text-sm text-rose-700">
                            {currency.format(item.unitPrice)}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Quitar ${item.product.name}`}
                          className="min-h-10 min-w-10 text-stone-600 hover:text-rose-700"
                          onClick={() => updateQuantity(item.key, 0)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      {(item.modifiers.removed.length > 0 ||
                        item.modifiers.sauces.length > 0 ||
                        item.modifiers.addons.length > 0 ||
                        item.notes) && (
                        <div className="mt-2 space-y-1 text-xs text-stone-600">
                          {item.modifiers.removed.length > 0 && (
                            <p>SIN {item.modifiers.removed.join(", ")}</p>
                          )}
                          {item.modifiers.sauces.length > 0 && (
                            <p>Salsas: {item.modifiers.sauces.join(", ")}</p>
                          )}
                          {item.modifiers.addons.length > 0 && (
                            <p>
                              Adicionales:{" "}
                              {item.modifiers.addons
                                .map((addon) => addon.name)
                                .join(", ")}
                            </p>
                          )}
                          {item.notes && <p>Nota: {item.notes}</p>}
                        </div>
                      )}
                      <div className="mt-2 flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label={`Disminuir cantidad de ${item.product.name}`}
                          className="min-h-9 min-w-9 border-stone-200"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <span className="min-w-6 text-center text-sm">
                          {item.quantity}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          aria-label={`Aumentar cantidad de ${item.product.name}`}
                          className="min-h-9 min-w-9 border-stone-200"
                          disabled={item.quantity >= maxQuantity}
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="mt-3 rounded-lg bg-stone-50 p-4 text-sm text-stone-600">
                Selecciona productos del menú para empezar.
              </p>
            )}
          </div>

          <div className="space-y-3 border-t border-stone-200 pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-600">
              Modalidad
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={deliveryType === "DINE_IN" ? "default" : "outline"}
                className="min-h-11 border-stone-200"
                onClick={() => setDeliveryType("DINE_IN")}
              >
                <Utensils className="h-4 w-4" />
                Para aquí
              </Button>
              <Button
                type="button"
                variant={deliveryType === "PICKUP" ? "default" : "outline"}
                className="min-h-11 border-stone-200"
                onClick={() => setDeliveryType("PICKUP")}
              >
                Para llevar
              </Button>
            </div>
            {deliveryType === "DINE_IN" && (
              <label className="block space-y-1.5 text-sm text-stone-600">
                Mesa
                <input
                  value={tableNumber}
                  onChange={(event) => setTableNumber(event.target.value)}
                  maxLength={50}
                  className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-50 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
                />
              </label>
            )}
            <label className="block space-y-1.5 text-sm text-stone-600">
              Nombre del cliente (opcional)
              <input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                maxLength={120}
                className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-50 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
              />
            </label>
            <label className="block space-y-1.5 text-sm text-stone-600">
              WhatsApp (dejar vacío si no tiene)
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                maxLength={32}
                className="min-h-11 w-full rounded-md border border-stone-200 bg-stone-50 px-3 text-base text-zinc-900 outline-none focus:border-rose-500/50"
              />
            </label>
          </div>

          <div className="flex items-center justify-between border-t border-stone-200 pt-4 font-semibold">
            <span>Total</span>
            <span className="text-rose-700">{currency.format(itemSubtotal)}</span>
          </div>
          {orderError && (
            <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {orderError}
            </p>
          )}
          <Button
            type="button"
            disabled={submitting || items.length === 0}
            className="min-h-[48px] w-full"
            onClick={() => void submitOrder()}
          >
            {submitting ? "Registrando..." : "Confirmar pedido"}
          </Button>
        </aside>
      </div>

      <Dialog
        open={productToCustomize !== null}
        onOpenChange={(open) => {
          if (!open) setProductToCustomize(null)
        }}
      >
        <DialogContent className="max-h-[92dvh] overflow-y-auto border-stone-200 bg-white text-zinc-900 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {productToCustomize?.name}
            </DialogTitle>
            <DialogDescription className="text-stone-600">
              Ajusta ingredientes, salsas, adicionales y nota para cocina.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            {groups.map((group) => {
              const activeOptions = group.options.filter((option) => option.isActive)
              if (!activeOptions.length) return null
              return (
                <section key={group.id} className="space-y-2">
                  <h3 className="text-sm font-semibold text-zinc-900">
                    {group.type === "EXCLUSION"
                      ? `Ingredientes · ${group.name}`
                      : group.type === "SAUCE"
                        ? `Salsas · ${group.name}`
                        : `Adicionales · ${group.name}`}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeOptions.map((option) => {
                      const excluded =
                        group.type === "EXCLUSION" &&
                        removedOptionIds.includes(option.id)
                      const selected =
                        group.type !== "EXCLUSION" &&
                        selectedOptionIds.includes(option.id)
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={excluded || selected}
                          onClick={() => {
                            if (group.type === "EXCLUSION") {
                              setRemovedOptionIds((current) =>
                                {
                                  if (excluded) {
                                    return current.filter((id) => id !== option.id)
                                  }
                                  const removedInGroup = current.filter((id) =>
                                    group.options.some((groupOption) => groupOption.id === id),
                                  ).length
                                  if (group.maxSelect !== null && removedInGroup >= group.maxSelect) {
                                    return current
                                  }
                                  return [...current, option.id]
                                },
                              )
                            } else {
                              toggleSelectedOption(group, option.id)
                            }
                          }}
                          className={`min-h-10 rounded-full border px-3 text-sm transition-colors ${
                            excluded || selected
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : "border-stone-200 bg-white text-zinc-900 hover:bg-stone-50"
                          }`}
                        >
                          {group.type === "EXCLUSION"
                            ? excluded
                              ? `Sin ${option.name}`
                              : option.name
                            : `${option.name}${group.type === "ADDON" ? ` · +${currency.format(Number(option.price))}` : ""}`}
                        </button>
                      )
                    })}
                  </div>
                </section>
              )
            })}
            <label className="block space-y-1.5 text-sm text-stone-600">
              Nota para cocina (opcional)
              <Textarea
                value={itemNotes}
                onChange={(event) => setItemNotes(event.target.value)}
                maxLength={500}
                className="min-h-20 border-stone-200 bg-stone-50 text-base"
              />
            </label>
            {!canAddProduct && (
              <p role="alert" className="text-sm text-rose-700">
                Completa las selecciones obligatorias de este producto.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Disminuir cantidad"
                  disabled={quantity <= 1}
                  className="min-h-10 min-w-10 border-stone-200"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="min-w-6 text-center">{quantity}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Aumentar cantidad"
                  disabled={
                    !productToCustomize ||
                    quantity >= remainingProductQuantity
                  }
                  className="min-h-10 min-w-10 border-stone-200"
                  onClick={() => setQuantity((current) => current + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {quantity > remainingProductQuantity && (
                <p role="alert" className="text-sm text-rose-700">
                  Alcanzaste el máximo permitido para este producto en el pedido.
                </p>
              )}
              <Button
                type="button"
                disabled={
                  !canAddProduct ||
                  !productToCustomize ||
                  quantity > remainingProductQuantity
                }
                className="min-h-11"
                onClick={addCustomizedProduct}
              >
                Agregar ·{" "}
                {currency.format(
                  (productToCustomize?.price ?? 0) +
                    selectedAddons.reduce((total, addon) => total + addon.price, 0),
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function CategoryButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-10 shrink-0 rounded-full border px-4 text-sm transition-colors ${
        active
          ? "border-rose-700 bg-rose-700 text-white"
          : "border-stone-200 bg-white text-stone-600 hover:border-rose-200 hover:text-rose-700"
      }`}
    >
      {children}
    </button>
  )
}
