"use client"

import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"
import { Minus, Pencil, Plus, Search, Trash2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { useAdminCategories } from "@/hooks/use-admin-categories"
import { useAdminProducts } from "@/hooks/use-admin-products"
import { useDebounce } from "@/hooks/use-debounce"
import { adminApi } from "@/lib/api/admin.api"
import type { ModifierGroup } from "@/types/modifier"
import {
  ProductModifiersEditor,
  toModifierGroupDraft,
  type ModifierGroupDraft,
} from "@/components/admin/inventory/product-modifiers-editor"
import type { CreateProductInput, Product, UpdateProductInput } from "@/types/product"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

interface ProductForm {
  name: string
  categoryId: string
  description: string
  price: string
  imageUrl: string
  stock: string
  minStock: string
  maxQuantityPerOrder: string
  deliveryAvailable: boolean
  availableFrom: string
  availableTo: string
  isActive: boolean
  modifierGroups: ModifierGroupDraft[]
  deletedModifierGroupIds: string[]
}

const emptyForm: ProductForm = {
  name: "",
  categoryId: "",
  description: "",
  price: "",
  imageUrl: "",
  stock: "0",
  minStock: "5",
  maxQuantityPerOrder: "10",
  deliveryAvailable: true,
  availableFrom: "",
  availableTo: "",
  isActive: true,
  modifierGroups: [],
  deletedModifierGroupIds: [],
}

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

export function ProductsTable() {
  const { products, loading, error, busyIds, saving, create, update, remove, refresh } =
    useAdminProducts()
  const {
    categories: inventoryCategories,
    activeCategories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useAdminCategories()
  const [form, setForm] = useState<ProductForm>(emptyForm)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [formError, setFormError] = useState("")
  const [savingModifiers, setSavingModifiers] = useState(false)
  const [formTab, setFormTab] = useState("data")
  const submitLock = useRef(false)
  const debouncedSearch = useDebounce(searchTerm, 350).trim().toLocaleLowerCase("es")
  const formSaving =
    saving || savingModifiers || Boolean(editing && busyIds.includes(editing.id))
  const selectedInactiveCategory =
    editing &&
    !activeCategories.some((category) => category.id === editing.categoryId)
      ? editing.category
      : null

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && product.isActive) ||
          (statusFilter === "inactive" && !product.isActive)
        const matchesCategory =
          categoryFilter === "all" || product.categoryId === categoryFilter
        const searchableText = `${product.name} ${product.description ?? ""}`
          .toLocaleLowerCase("es")
        const matchesSearch = searchableText.includes(debouncedSearch)
        return matchesStatus && matchesCategory && matchesSearch
      }),
    [categoryFilter, debouncedSearch, products, statusFilter],
  )

  function openCreateDialog() {
    setEditing(null)
    setForm(emptyForm)
    setFormError("")
    setFormTab("data")
    setDialogOpen(true)
  }

  function openEditDialog(product: Product) {
    setEditing(product)
    setForm({
      name: product.name,
      categoryId: product.categoryId,
      description: product.description ?? "",
      price: String(product.price),
      imageUrl: product.imageUrl ?? "",
      stock: String(product.stock),
      minStock: String(product.minStock),
      maxQuantityPerOrder: String(product.maxQuantityPerOrder),
      deliveryAvailable: product.deliveryAvailable,
      availableFrom: product.availableFrom ?? "",
      availableTo: product.availableTo ?? "",
      isActive: product.isActive,
      modifierGroups: (product.modifierGroups ?? []).map(toModifierGroupDraft),
      deletedModifierGroupIds: [],
    })
    setFormError("")
    setFormTab("data")
    setDialogOpen(true)
  }

  function closeFormDialog(open: boolean) {
    setDialogOpen(open)
    if (!open) {
      setEditing(null)
      setForm(emptyForm)
      setFormError("")
    }
  }

  function toPayload(): CreateProductInput {
    if (Boolean(form.availableFrom) !== Boolean(form.availableTo)) {
      throw new Error("Configura juntos los horarios de inicio y finalización.")
    }
    if (!form.categoryId) throw new Error("Selecciona una categoría activa.")
    return {
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description.trim() || undefined,
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || undefined,
      stock: Number(form.stock),
      minStock: Number(form.minStock),
      maxQuantityPerOrder: Number(form.maxQuantityPerOrder),
      deliveryAvailable: form.deliveryAvailable,
      availableFrom: form.availableFrom || null,
      availableTo: form.availableTo || null,
      isActive: form.isActive,
    }
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitLock.current) return
    submitLock.current = true
    setFormError("")
    try {
      const payload = toPayload()
      let savedProduct: Product
      if (editing) {
        savedProduct = await update(editing.id, payload satisfies UpdateProductInput)
      } else {
        savedProduct = await create(payload)
        setEditing(savedProduct)
      }
      setSavingModifiers(true)
      await saveModifiers(savedProduct.id)
      await refresh()
      closeFormDialog(false)
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : "No se pudo guardar el producto.",
      )
    } finally {
      setSavingModifiers(false)
      submitLock.current = false
    }
  }

  async function saveModifiers(productId: string) {
    const groups = [...form.modifierGroups]
    for (let index = 0; index < groups.length; index += 1) {
      const group = groups[index]
      const maxSelect =
        group.type === "SAUCE" && group.maxSelect.trim()
          ? Number(group.maxSelect)
          : null
      if (!group.name.trim()) throw new Error("Cada grupo necesita un nombre.")
      if (
        maxSelect !== null &&
        (!Number.isInteger(maxSelect) || maxSelect < 1)
      ) {
        throw new Error(`La cantidad máxima de salsas en ${group.name} debe ser un entero positivo.`)
      }
      if (
        group.options.some(
          (option) =>
            !option.name.trim() ||
            !Number.isFinite(Number(option.price)) ||
            Number(option.price) < 0,
        )
      ) {
        throw new Error(`Revisa los nombres y precios de las opciones en ${group.name}.`)
      }
      const payload = {
        name: group.name.trim(),
        type: group.type,
        minSelect: 0,
        maxSelect: group.type === "SAUCE" ? maxSelect : null,
        displayOrder: Number(group.displayOrder),
        options: group.options.map((option) => ({
          ...(option.id ? { id: option.id } : {}),
          name: option.name.trim(),
          price: Number(option.price),
          isDefault: option.isDefault,
          isActive: option.isActive,
        })),
        deletedOptionIds: group.deletedOptionIds,
      }
      let savedGroup: ModifierGroup
      if (group.id) {
        savedGroup = await adminApi.updateModifierGroup(group.id, payload)
      } else {
        const { deletedOptionIds: _deletedOptionIds, ...createPayload } = payload
        savedGroup = await adminApi.createModifierGroup(productId, createPayload)
      }
      groups[index] = toModifierGroupDraft(savedGroup)
      setForm((current) => ({
        ...current,
        modifierGroups: current.modifierGroups.map((currentGroup, currentIndex) =>
          currentIndex === index ? groups[index] : currentGroup,
        ),
      }))
    }
    for (const groupId of form.deletedModifierGroupIds) {
      await adminApi.deleteModifierGroup(groupId)
      setForm((current) => ({
        ...current,
        deletedModifierGroupIds: current.deletedModifierGroupIds.filter(
          (id) => id !== groupId,
        ),
      }))
    }
  }

  async function patchProduct(id: string, changes: UpdateProductInput) {
    try {
      await update(id, changes)
    } catch {
      return
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    try {
      await remove(deleting.id)
      setDeleting(null)
    } catch {
      return
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <p
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      <section className="rounded-xl border border-stone-200 bg-white backdrop-blur-md">
        <header className="flex flex-col gap-4 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-serif text-xl text-zinc-900">Inventario de platos</h2>
            <p className="mt-1 text-sm text-stone-600">
              Administra existencias, publicación y límites de cada producto.
            </p>
          </div>
          <label className="relative block sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
            <Input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar plato..."
              aria-label="Buscar platos por nombre o descripción"
              className="min-h-[44px] border-stone-200 bg-stone-100 pl-10 text-base"
            />
          </label>
          <Button
            type="button"
            className="min-h-[44px]"
            onClick={openCreateDialog}
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo plato
          </Button>
        </header>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="flex items-center gap-3 text-sm text-stone-600">
              <span className="text-xs uppercase tracking-[0.15em] text-stone-600">
                Estado
              </span>
              <select
                aria-label="Filtrar por estado"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="min-h-[44px] rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-stone-600 outline-none focus:border-rose-500/50"
              >
                <option value="all">Todos</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
            </label>
            <label className="flex items-center gap-3 text-sm text-stone-600">
              <span className="text-xs uppercase tracking-[0.15em] text-stone-600">
                Categoría
              </span>
              <select
                aria-label="Filtrar por categoría"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="min-h-[44px] rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-stone-600 outline-none focus:border-rose-500/50"
              >
                <option value="all">Todas</option>
                {inventoryCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="overflow-x-auto rounded-md border border-stone-200">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="border-stone-200 hover:bg-transparent">
                  <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">Plato</TableHead>
                  <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">Categoría</TableHead>
                  <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">Precio</TableHead>
                  <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">Stock</TableHead>
                  <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">Estado</TableHead>
                  <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">Público</TableHead>
                  <TableHead className="text-right text-xs uppercase tracking-[0.15em] text-stone-600">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }, (_, index) => (
                    <TableRow key={`inventory-skeleton-${index}`} className="border-stone-200">
                      {Array.from({ length: 7 }, (_, cellIndex) => (
                        <TableCell key={cellIndex}>
                          <Skeleton className="h-5 w-full max-w-32" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-stone-600">
                      No hay productos para estos filtros.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => {
                    const busy = busyIds.includes(product.id)
                    const lowStock = product.stock <= product.minStock
                    return (
                      <TableRow key={product.id} className="border-stone-200 hover:bg-stone-50">
                        <TableCell className="min-w-48">
                          <div className="font-medium text-zinc-900">{product.name}</div>
                          <div className="mt-1 max-w-xs truncate text-xs text-stone-600">
                                  {product.category?.name ?? "Sin categoría"} · Máx. {product.maxQuantityPerOrder} ·{" "}
                            {product.deliveryAvailable ? "Domicilio" : "Solo recoger"}
                          </div>
                        </TableCell>
                        <TableCell className="text-stone-600">{product.category?.name ?? "—"}</TableCell>
                        <TableCell className="text-stone-600">{currency.format(product.price)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              aria-label={`Reducir stock de ${product.name}`}
                              disabled={busy || product.stock <= 0}
                              onClick={() => void patchProduct(product.id, { stock: Math.max(0, product.stock - 1) })}
                              className="min-h-[44px] min-w-[44px] border-stone-200 bg-transparent"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className={`min-w-6 text-center font-medium ${lowStock ? "text-rose-700" : "text-stone-600"}`}>
                              {product.stock}
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              aria-label={`Aumentar stock de ${product.name}`}
                              disabled={busy}
                              onClick={() => void patchProduct(product.id, { stock: product.stock + 1 })}
                              className="min-h-[44px] min-w-[44px] border-stone-200 bg-transparent"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                            <span className="hidden text-xs text-stone-500 sm:inline">
                              mín. {product.minStock}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={lowStock ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}>
                            {lowStock ? "Stock bajo" : "En stock"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={product.isActive}
                              disabled={busy}
                              aria-label={`${product.isActive ? "Desactivar" : "Activar"} ${product.name}`}
                              onCheckedChange={(checked) => void patchProduct(product.id, { isActive: checked })}
                            />
                            <span className="text-xs text-stone-600">
                              {product.isActive ? "Activo" : "Inactivo"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Editar ${product.name}`}
                              disabled={busy}
                              className="min-h-[44px] min-w-[44px]"
                              onClick={() => openEditDialog(product)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Retirar ${product.name}`}
                              disabled={busy}
                              className="min-h-[44px] min-w-[44px]"
                              onClick={() => setDeleting(product)}
                            >
                              <Trash2 className="h-4 w-4 text-rose-700" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={closeFormDialog}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto border-stone-200 bg-white text-zinc-900 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {editing ? "Editar plato" : "Nuevo plato"}
            </DialogTitle>
            <DialogDescription className="text-stone-600">
              Define el inventario, las reglas por pedido y el horario de disponibilidad.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitForm} className="space-y-4">
              <Tabs value={formTab} onValueChange={setFormTab} className="space-y-4">
                <TabsList className="grid h-auto w-full grid-cols-2 rounded-lg bg-stone-100 p-1">
                  <TabsTrigger
                    value="data"
                    className="min-h-[44px] text-sm data-[state=active]:bg-white data-[state=active]:text-zinc-900"
                  >
                    1. Datos del Plato
                  </TabsTrigger>
                  <TabsTrigger
                    value="modifiers"
                    className="min-h-[44px] text-sm data-[state=active]:bg-white data-[state=active]:text-zinc-900"
                  >
                    2. Toppings y Personalización
                    {form.modifierGroups.length > 0 && (
                      <span className="ml-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs text-rose-700">
                        {form.modifierGroups.length}
                      </span>
                    )}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="data" className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Nombre">
                <Input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
              <FormField label="Categoría">
                <Select
                  value={form.categoryId}
                  onValueChange={(categoryId) => setForm({ ...form, categoryId })}
                  disabled={categoriesLoading || activeCategories.length === 0}
                >
                  <SelectTrigger
                    aria-label="Categoría obligatoria"
                    aria-invalid={!form.categoryId}
                    className="min-h-[44px] w-full border-stone-200 bg-stone-100 text-base"
                  >
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeCategories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                    {selectedInactiveCategory && (
                      <SelectItem value={selectedInactiveCategory.id}>
                        {selectedInactiveCategory.name} · inactiva
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {categoriesError && (
                  <span role="alert" className="block text-xs normal-case tracking-normal text-rose-700">
                    {categoriesError}
                  </span>
                )}
                {!categoriesLoading && activeCategories.length === 0 && (
                  <span className="block text-xs normal-case tracking-normal text-amber-700">
                    Crea o activa una categoría antes de guardar platos.
                  </span>
                )}
              </FormField>
              <FormField label="Precio (COP)">
                <Input required type="number" min="0" step="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
              <FormField label="URL de imagen">
                <Input type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
              <FormField label="Stock">
                <Input required type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
              <FormField label="Stock mínimo">
                <Input required type="number" min="0" step="1" value={form.minStock} onChange={(event) => setForm({ ...form, minStock: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
              <FormField label="Máximo por pedido">
                <Input required type="number" min="1" step="1" value={form.maxQuantityPerOrder} onChange={(event) => setForm({ ...form, maxQuantityPerOrder: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
              <FormField label="Disponible desde">
                <Input type="time" value={form.availableFrom} onChange={(event) => setForm({ ...form, availableFrom: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
              <FormField label="Disponible hasta">
                <Input type="time" value={form.availableTo} onChange={(event) => setForm({ ...form, availableTo: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
              </FormField>
            </div>
            <FormField label="Descripción">
              <Textarea maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="border-stone-200 bg-stone-100 text-base" />
            </FormField>
            <label className="flex min-h-[44px] items-center gap-3 text-sm text-stone-600">
              <Switch
                checked={form.deliveryAvailable}
                onCheckedChange={(checked) => setForm({ ...form, deliveryAvailable: checked })}
              />
              Disponible para domicilio
            </label>
            <label className="flex min-h-[44px] items-center gap-3 text-sm text-stone-600">
              <Switch
                checked={form.isActive}
                onCheckedChange={(checked) => setForm({ ...form, isActive: checked })}
              />
              Publicar en el menú
            </label>
              </TabsContent>
              <TabsContent value="modifiers">
                <ProductModifiersEditor
                  groups={form.modifierGroups}
                  deletedGroupIds={form.deletedModifierGroupIds}
                  onChange={(modifierGroups, deletedModifierGroupIds) =>
                    setForm((current) => ({
                      ...current,
                      modifierGroups,
                      deletedModifierGroupIds,
                    }))
                  }
                />
              </TabsContent>
            </Tabs>
            {formError && <p role="alert" className="text-sm text-rose-700">{formError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" disabled={formSaving} onClick={() => closeFormDialog(false)} className="min-h-[44px] border-stone-200 bg-transparent">
                Cancelar
              </Button>
              <Button type="submit" disabled={formSaving || categoriesLoading || activeCategories.length === 0} className="min-h-[44px]">
                {formSaving ? "Guardando..." : editing ? "Guardar cambios" : "Crear plato"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => { if (!open) setDeleting(null) }}>
        <AlertDialogContent className="border-stone-200 bg-white text-zinc-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">
              ¿Retirar {deleting?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-stone-600">
              Se ocultará del menú sin borrar sus referencias históricas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-[44px] border-stone-200 bg-transparent">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={Boolean(deleting && busyIds.includes(deleting.id))}
              onClick={(event) => {
                event.preventDefault()
                void confirmDelete()
              }}
              className="min-h-[44px] bg-rose-700 text-rose-50 hover:bg-rose-600"
            >
              Retirar plato
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-2 text-xs uppercase tracking-[0.15em] text-stone-600">
      {label}
      {children}
    </label>
  )
}
