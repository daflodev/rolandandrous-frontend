"use client"

import { useRef, useState, type FormEvent } from "react"
import { Pencil, Plus, Search, Trash2 } from "lucide-react"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { useAdminCategories } from "@/hooks/use-admin-categories"
import type { Category, CreateCategoryInput } from "@/types/category"

interface CategoryForm {
  name: string
  slug: string
  description: string
  displayOrder: string
  isActive: boolean
}

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  displayOrder: "0",
  isActive: true,
}

export function CategoriesTable() {
  const [search, setSearch] = useState("")
  const [form, setForm] = useState<CategoryForm>(emptyForm)
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formError, setFormError] = useState("")
  const [deleteError, setDeleteError] = useState("")
  const submitLock = useRef(false)
  const {
    categories,
    loading,
    saving,
    error,
    busyIds,
    refresh,
    create,
    update,
    remove,
  } = useAdminCategories(search)
  const formSaving = saving || Boolean(editing && busyIds.includes(editing.id))

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setFormError("")
    setDialogOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      displayOrder: String(category.displayOrder),
      isActive: category.isActive,
    })
    setFormError("")
    setDialogOpen(true)
  }

  function closeDialog(open: boolean) {
    setDialogOpen(open)
    if (!open) {
      setEditing(null)
      setForm(emptyForm)
      setFormError("")
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitLock.current) return
    submitLock.current = true
    setFormError("")

    const payload: CreateCategoryInput = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      displayOrder: Number(form.displayOrder),
      isActive: form.isActive,
    }

    try {
      if (editing) await update(editing.id, payload)
      else await create(payload)
      closeDialog(false)
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : "No se pudo guardar la categoría.",
      )
    } finally {
      submitLock.current = false
    }
  }

  async function changeActive(category: Category, isActive: boolean) {
    try {
      await update(category.id, { isActive })
    } catch {
      return
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    try {
      await remove(deleting.id)
      setDeleting(null)
      setDeleteError("")
    } catch (cause) {
      setDeleteError(
        cause instanceof Error
          ? cause.message
          : "No se pudo eliminar la categoría.",
      )
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-rose-700">
            Organización del menú
          </p>
          <h1 className="mt-2 font-serif text-3xl text-zinc-900">Categorías</h1>
          <p className="mt-2 text-stone-600">
            Administra el orden, la visibilidad y las categorías de los platos.
          </p>
        </div>
        <Button type="button" className="min-h-[44px]" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva categoría
        </Button>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white backdrop-blur-md">
        <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-serif text-xl text-zinc-900">Todas las categorías</h2>
            <p className="mt-1 text-sm text-stone-600">
              El orden determina cómo aparecen en el menú público.
            </p>
          </div>
          <label className="relative block sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar categoría..."
              aria-label="Buscar categorías por nombre o descripción"
              className="min-h-[44px] border-stone-200 bg-stone-100 pl-10 text-base"
            />
          </label>
        </div>

        <div className="overflow-x-auto p-4 sm:p-5">
          <Table className="min-w-[700px]">
            <TableHeader>
              <TableRow className="border-stone-200 hover:bg-transparent">
                <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">
                  Categoría
                </TableHead>
                <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">
                  Slug
                </TableHead>
                <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">
                  Platos
                </TableHead>
                <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">
                  Orden
                </TableHead>
                <TableHead className="text-xs uppercase tracking-[0.15em] text-stone-600">
                  Activa
                </TableHead>
                <TableHead className="text-right text-xs uppercase tracking-[0.15em] text-stone-600">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }, (_, row) => (
                  <TableRow key={`category-skeleton-${row}`} className="border-stone-200">
                    {Array.from({ length: 6 }, (_, cell) => (
                      <TableCell key={cell}>
                        <Skeleton className="h-5 w-full max-w-36" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : categories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-stone-600">
                    No hay categorías que coincidan con la búsqueda.
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((category) => {
                  const busy = busyIds.includes(category.id)
                  return (
                    <TableRow key={category.id} className="border-stone-200 hover:bg-stone-50">
                      <TableCell>
                        <div className="font-medium text-zinc-900">{category.name}</div>
                        {category.description && (
                          <p className="mt-1 max-w-xs truncate text-xs text-stone-600">
                            {category.description}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-stone-600">{category.slug}</TableCell>
                      <TableCell className="text-stone-600">
                        {category._count?.items ?? 0}
                      </TableCell>
                      <TableCell className="text-stone-600">{category.displayOrder}</TableCell>
                      <TableCell>
                        <Switch
                          checked={category.isActive}
                          disabled={busy}
                          aria-label={`${category.isActive ? "Desactivar" : "Activar"} ${category.name}`}
                          onCheckedChange={(checked) => void changeActive(category, checked)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Editar ${category.name}`}
                            disabled={busy}
                            className="min-h-[44px] min-w-[44px]"
                            onClick={() => openEdit(category)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Eliminar ${category.name}`}
                            disabled={busy}
                            className="min-h-[44px] min-w-[44px]"
                            onClick={() => {
                              setDeleteError("")
                              setDeleting(category)
                            }}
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
          <Button
            type="button"
            variant="outline"
            className="mt-4 min-h-[44px] border-stone-200 bg-transparent"
            disabled={loading}
            onClick={() => void refresh()}
          >
            Actualizar
          </Button>
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto border-stone-200 bg-white text-zinc-900 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">
              {editing ? "Editar categoría" : "Nueva categoría"}
            </DialogTitle>
            <DialogDescription className="text-stone-600">
              Define el nombre, la ruta pública y el orden del menú.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <FormField label="Nombre">
              <Input
                required
                maxLength={80}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="min-h-[44px] border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Slug">
              <Input
                required
                maxLength={100}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                className="min-h-[44px] border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Descripción">
              <Textarea
                maxLength={1000}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                className="border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <FormField label="Orden de visualización">
              <Input
                required
                type="number"
                min="0"
                max="10000"
                step="1"
                value={form.displayOrder}
                onChange={(event) =>
                  setForm({ ...form, displayOrder: event.target.value })
                }
                className="min-h-[44px] border-stone-200 bg-stone-100 text-base"
              />
            </FormField>
            <label className="flex min-h-[44px] items-center gap-3 text-sm text-stone-600">
              <Switch
                checked={form.isActive}
                onCheckedChange={(isActive) => setForm({ ...form, isActive })}
              />
              Categoría activa en el menú público
            </label>
            {formError && (
              <p role="alert" className="text-sm text-rose-700">
                {formError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={formSaving}
                onClick={() => closeDialog(false)}
                className="min-h-[44px] border-stone-200 bg-transparent"
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={formSaving} className="min-h-[44px]">
                {formSaving ? "Guardando..." : editing ? "Guardar cambios" : "Crear categoría"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
      >
        <AlertDialogContent className="border-stone-200 bg-white text-zinc-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif">
              ¿Eliminar {deleting?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-stone-600">
              Solo se podrá eliminar si no tiene platos asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <p role="alert" className="text-sm text-rose-700">
              {deleteError}
            </p>
          )}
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
              Eliminar categoría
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
  children: React.ReactNode
}) {
  return (
    <label className="block space-y-2 text-xs uppercase tracking-[0.15em] text-stone-600">
      {label}
      {children}
    </label>
  )
}
