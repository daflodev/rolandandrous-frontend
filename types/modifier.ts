export type ModifierType = "EXCLUSION" | "SAUCE" | "ADDON"

export interface ModifierOption {
  id: string
  groupId: string
  name: string
  price: number | string
  isDefault: boolean
  isActive: boolean
}

export interface ModifierGroup {
  id: string
  productId: string
  name: string
  type: ModifierType
  minSelect: number
  maxSelect: number | null
  displayOrder: number
  options: ModifierOption[]
}

export interface OrderModifierSnapshot {
  removed: string[]
  sauces: string[]
  addons: Array<{ id: string; name: string; price: number }>
}

export interface ProductCustomization {
  removedOptionIds: string[]
  selectedOptionIds: string[]
  modifiers: OrderModifierSnapshot
  notes: string
  unitPrice: number
}
