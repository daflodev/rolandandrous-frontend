"use client"

import { useMemo, useState, type KeyboardEvent } from "react"
import { Check, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ModifierGroup, ModifierType } from "@/types/modifier"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})

export interface ModifierOptionDraft {
  id?: string
  name: string
  price: string
  isDefault: boolean
  isActive: boolean
}

export interface ModifierGroupDraft {
  id?: string
  name: string
  type: ModifierType
  minSelect: string
  maxSelect: string
  displayOrder: string
  options: ModifierOptionDraft[]
  deletedOptionIds: string[]
}

interface ProductModifiersEditorProps {
  groups: ModifierGroupDraft[]
  deletedGroupIds: string[]
  onChange: (groups: ModifierGroupDraft[], deletedGroupIds: string[]) => void
}

const templates: Record<string, ModifierGroupDraft[]> = {
  "Hamburguesa / Sándwich": [
    makeGroup("Ingredientes incluidos", "EXCLUSION", ["Lechuga", "Tomate", "Cebolla"]),
    makeGroup("Salsas", "SAUCE", ["Salsa de la casa", "BBQ", "Mayonesa"]),
    makeGroup("Toppings extra", "ADDON", ["Queso extra", "Tocineta"]),
  ],
  "Plato Fuerte": [
    makeGroup("Acompañamientos incluidos", "EXCLUSION", ["Ensalada", "Papas", "Arroz"]),
    makeGroup("Salsas", "SAUCE", ["Salsa de la casa", "Ají suave"]),
    makeGroup("Adicionales", "ADDON", ["Porción de papas", "Queso gratinado"]),
  ],
  Bebida: [
    makeGroup("Preferencias", "EXCLUSION", ["Hielo", "Limón"]),
    makeGroup("Sabor", "SAUCE", ["Natural", "Maracuyá", "Limonada"]),
  ],
}

function makeGroup(
  name: string,
  type: ModifierType,
  optionNames: string[],
): ModifierGroupDraft {
  return {
    name,
    type,
    minSelect: "0",
    maxSelect: type === "SAUCE" ? "" : "",
    displayOrder: "0",
    options: optionNames.map((optionName) => ({
      name: optionName,
      price: type === "ADDON" ? "5000" : "0",
      isDefault: type === "EXCLUSION",
      isActive: true,
    })),
    deletedOptionIds: [],
  }
}

export function toModifierGroupDraft(group: ModifierGroup): ModifierGroupDraft {
  return {
    id: group.id,
    name: group.name,
    type: group.type,
    minSelect: String(group.minSelect),
    maxSelect: group.maxSelect === null ? "" : String(group.maxSelect),
    displayOrder: String(group.displayOrder),
    options: group.options.map((option) => ({
      id: option.id,
      name: option.name,
      price: String(option.price),
      isDefault: option.isDefault,
      isActive: option.isActive,
    })),
    deletedOptionIds: [],
  }
}

export function ProductModifiersEditor({
  groups,
  deletedGroupIds,
  onChange,
}: ProductModifiersEditorProps) {
  const [draftNames, setDraftNames] = useState<Record<ModifierType, string>>({
    EXCLUSION: "",
    SAUCE: "",
    ADDON: "",
  })

  const allOptions = useMemo(
    () =>
      (["EXCLUSION", "SAUCE", "ADDON"] as const).map((type) => ({
        type,
        options: groups
          .flatMap((group, groupIndex) =>
            group.type === type
              ? group.options.map((option, optionIndex) => ({
                  groupIndex,
                  optionIndex,
                  option,
                }))
              : [],
          ),
      })),
    [groups],
  )

  function setGroups(nextGroups: ModifierGroupDraft[]) {
    onChange(nextGroups, deletedGroupIds)
  }

  function groupFor(type: ModifierType): ModifierGroupDraft {
    const existing = groups.find((group) => group.type === type)
    if (existing) return existing
    const label =
      type === "EXCLUSION"
        ? "Ingredientes incluidos"
        : type === "SAUCE"
          ? "Salsas"
          : "Toppings extra"
    return makeGroup(label, type, [])
  }

  function addChip(type: ModifierType) {
    const name = draftNames[type].trim()
    if (!name) return
    const group = groupFor(type)
    const nextGroups = groups.some((current) => current.type === type)
      ? groups.map((current) =>
          current === group
            ? {
                ...current,
                options: [
                  ...current.options,
                  {
                    name,
                    price: "0",
                    isDefault: type === "EXCLUSION",
                    isActive: true,
                  },
                ],
              }
            : current,
        )
      : [...groups, { ...group, options: [{ name, price: "0", isDefault: type === "EXCLUSION", isActive: true }] }]
    setGroups(nextGroups)
    setDraftNames((current) => ({ ...current, [type]: "" }))
  }

  function removeOption(groupIndex: number, optionIndex: number) {
    const group = groups[groupIndex]
    const option = group.options[optionIndex]
    setGroups(
      groups.map((current, index) =>
        index === groupIndex
          ? {
              ...current,
              options: current.options.filter((_, itemIndex) => itemIndex !== optionIndex),
              deletedOptionIds: option?.id
                ? [...current.deletedOptionIds, option.id]
                : current.deletedOptionIds,
            }
          : current,
      ),
    )
  }

  function editAddon(groupIndex: number, optionIndex: number, changes: Partial<ModifierOptionDraft>) {
    setGroups(
      groups.map((group, index) =>
        index === groupIndex
          ? {
              ...group,
              options: group.options.map((option, itemIndex) =>
                itemIndex === optionIndex ? { ...option, ...changes } : option,
              ),
            }
          : group,
      ),
    )
  }

  function handleEnter(event: KeyboardEvent<HTMLInputElement>, type: ModifierType) {
    if (event.key === "Enter") {
      event.preventDefault()
      addChip(type)
    }
  }

  function applyTemplate(name: string) {
    const template = templates[name]
    if (!template) return
    onChange(
      template.map((group, index) => ({ ...group, displayOrder: String(index) })),
      [...deletedGroupIds, ...groups.flatMap((group) => (group.id ? [group.id] : []))],
    )
  }

  function removeGroup(groupIndex: number) {
    const group = groups[groupIndex]
    onChange(
      groups.filter((_, index) => index !== groupIndex),
      group.id ? [...deletedGroupIds, group.id] : deletedGroupIds,
    )
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-zinc-900">Plantillas rápidas</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.keys(templates).map((name) => (
            <Button
              key={name}
              type="button"
              variant="outline"
              className="min-h-[44px] border-stone-200 bg-white text-zinc-900 hover:bg-stone-100"
              onClick={() => applyTemplate(name)}
            >
              {name}
            </Button>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div>
          <h3 className="font-serif text-lg text-zinc-900">
            A — Ingredientes incluidos
          </h3>
          <p className="text-sm text-stone-600">El cliente puede pedir que se los quiten.</p>
        </div>
        <div className="flex gap-2">
          <Input
            value={draftNames.EXCLUSION}
            onChange={(event) =>
              setDraftNames((current) => ({ ...current, EXCLUSION: event.target.value }))
            }
            onKeyDown={(event) => handleEnter(event, "EXCLUSION")}
            placeholder="Ej. Cebolla, tomate..."
            aria-label="Agregar ingrediente incluido"
            className="min-h-[44px] border-stone-200 bg-stone-100 text-base"
          />
          <Button
            type="button"
            aria-label="Agregar ingrediente"
            className="min-h-[44px] min-w-[44px]"
            onClick={() => addChip("EXCLUSION")}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <ChipList
          items={allOptions.find((entry) => entry.type === "EXCLUSION")?.options ?? []}
          emptyText="Agrega los ingredientes incluidos en este plato."
          onRemove={removeOption}
        />
      </section>

      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div>
          <h3 className="font-serif text-lg text-zinc-900">B — Salsas a elección</h3>
          <p className="text-sm text-stone-600">Sin costo extra para el cliente.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={draftNames.SAUCE}
            onChange={(event) =>
              setDraftNames((current) => ({ ...current, SAUCE: event.target.value }))
            }
            onKeyDown={(event) => handleEnter(event, "SAUCE")}
            placeholder="Ej. BBQ, mayonesa..."
            aria-label="Agregar salsa"
            className="min-h-[44px] border-stone-200 bg-stone-100 text-base"
          />
          <Button
            type="button"
            variant="outline"
            className="min-h-[44px] border-stone-200 bg-white text-zinc-900"
            onClick={() => addChip("SAUCE")}
          >
            <Plus className="mr-2 h-4 w-4" />
            Agregar salsa
          </Button>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="sauce-limit"
            className="text-sm font-medium text-stone-600"
          >
            ¿Cuántas salsas puede elegir el cliente?
          </label>
          <select
            id="sauce-limit"
            value={groupFor("SAUCE").maxSelect || "all"}
            onChange={(event) => {
              const nextValue = event.target.value
              const group = groupFor("SAUCE")
              const updated = {
                ...group,
                maxSelect: nextValue === "all" ? "" : nextValue,
                minSelect: "0",
              }
              setGroups(
                groups.some((current) => current.type === "SAUCE")
                  ? groups.map((current) => (current === group ? updated : current))
                  : [...groups, updated],
              )
            }}
            className="min-h-[44px] rounded-md border border-stone-200 bg-stone-100 px-3 text-base text-zinc-900"
          >
            <option value="all">Todas las que quiera</option>
            <option value="1">Máximo 1 salsa</option>
            <option value="2">Máximo 2 salsas</option>
            <option value="3">Máximo 3 salsas</option>
            <option value="4">Máximo 4 salsas</option>
          </select>
        </div>
        <ChipList
          items={allOptions.find((entry) => entry.type === "SAUCE")?.options ?? []}
          emptyText="Agrega las salsas disponibles."
          onRemove={removeOption}
        />
      </section>

      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div>
          <h3 className="font-serif text-lg text-zinc-900">C — Toppings / Adicionales</h3>
          <p className="text-sm text-stone-600">Indica el precio extra por cada adicional.</p>
        </div>
        <div className="space-y-2">
          {(allOptions.find((entry) => entry.type === "ADDON")?.options ?? []).map(
            ({ groupIndex, optionIndex, option }) => (
              <div
                key={option.id ?? `${groupIndex}-${optionIndex}`}
                className="grid gap-2 rounded-lg border border-stone-200 bg-stone-100/70 p-2 sm:grid-cols-[1fr_180px_auto] sm:items-center"
              >
                <Input
                  value={option.name}
                  onChange={(event) =>
                    editAddon(groupIndex, optionIndex, { name: event.target.value })
                  }
                  placeholder="Nombre del adicional"
                  aria-label="Nombre del adicional"
                  className="min-h-[44px] border-stone-200 bg-white text-base"
                />
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={option.price}
                  onChange={(event) =>
                    editAddon(groupIndex, optionIndex, { price: event.target.value })
                  }
                  placeholder="Precio extra $"
                  aria-label="Precio extra"
                  className="min-h-[44px] border-stone-200 bg-white text-base"
                />
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Quitar ${option.name || "adicional"}`}
                  className="min-h-[44px] min-w-[44px] text-rose-700 hover:bg-rose-50"
                  onClick={() => removeOption(groupIndex, optionIndex)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ),
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px] border-stone-200 bg-white text-zinc-900"
          onClick={() =>
            setGroups(
              groups.some((group) => group.type === "ADDON")
                ? groups.map((group) =>
                    group.type === "ADDON"
                      ? {
                          ...group,
                          options: [
                            ...group.options,
                            {
                              name: "",
                              price: "0",
                              isDefault: false,
                              isActive: true,
                            },
                          ],
                        }
                      : group,
                  )
                : [
                    ...groups,
                    {
                      ...makeGroup("Toppings extra", "ADDON", []),
                      options: [
                        {
                          name: "",
                          price: "0",
                          isDefault: false,
                          isActive: true,
                        },
                      ],
                    },
                  ],
            )
          }
        >
          <Plus className="mr-2 h-4 w-4" />
          Agregar adicional
        </Button>
      </section>

      {groups.length > 0 && (
        <section className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/60 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-zinc-900">
            <Check className="h-4 w-4 text-rose-600" />
            Vista previa del cliente
          </h3>
          {groups.map((group, index) => (
            <div key={group.id ?? `${group.type}-${index}`} className="space-y-1">
              <p className="text-sm font-medium text-stone-600">{group.name}</p>
              <div className="flex flex-wrap gap-2">
                {group.options.length ? (
                  group.options.map((option, optionIndex) => (
                    <span
                      key={option.id ?? `${index}-${optionIndex}`}
                      className="rounded-full border border-stone-200 bg-white px-3 py-1 text-sm text-zinc-900"
                    >
                      {option.name || "Nueva opción"}
                      {group.type === "ADDON" &&
                        ` · +${currency.format(Number(option.price) || 0)}`}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-stone-500">Aún no hay opciones.</span>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {groups.length > 0 && (
        <div className="space-y-2">
          {groups.map((group, index) => (
            <div
              key={`group-controls-${group.id ?? index}`}
              className="flex items-center justify-between rounded-md border border-stone-200 bg-white px-3 py-2"
            >
              <span className="text-sm text-stone-600">
                {group.name || "Grupo"} · {group.options.length} opciones
              </span>
              <Button
                type="button"
                variant="ghost"
                className="min-h-[40px] text-rose-700 hover:bg-rose-50"
                onClick={() => removeGroup(index)}
              >
                Quitar bloque
              </Button>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-stone-500">
        {deletedGroupIds.length > 0
          ? "Los grupos retirados se eliminarán al guardar el plato."
          : "Los cambios se aplican al guardar el plato."}
      </p>
    </div>
  )
}

function ChipList({
  items,
  emptyText,
  onRemove,
}: {
  items: Array<{
    groupIndex: number
    optionIndex: number
    option: ModifierOptionDraft
  }>
  emptyText: string
  onRemove: (groupIndex: number, optionIndex: number) => void
}) {
  if (items.length === 0) {
    return <p className="text-sm text-stone-500">{emptyText}</p>
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ groupIndex, optionIndex, option }) => (
        <span
          key={option.id ?? `${groupIndex}-${optionIndex}`}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-stone-200 bg-stone-100 px-3 text-sm text-zinc-900"
        >
          {option.name || "Opción"}
          <button
            type="button"
            aria-label={`Quitar ${option.name || "opción"}`}
            onClick={() => onRemove(groupIndex, optionIndex)}
            className="rounded-full text-stone-600 hover:text-rose-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}
    </div>
  )
}
