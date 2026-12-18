export type ModifierType = "EXCLUSION" | "SAUCE" | "ADDON"
export type PublicModifierType = ModifierType | "CHOICE"

export interface ModifierOption {
  id: string
  groupId: string
  name: string
  price: number | string
  extraPrice?: number | string
  isDefault: boolean
  isActive: boolean
  ingredientId?: string | null
  ingredient?: { id: string; name: string } | null
  isRemovable?: boolean
}

export interface ModifierGroup {
  id: string
  productId: string
  name: string
  type: ModifierType
  minSelect: number
  maxSelect: number | null
  displayOrder: number
  isRequired?: boolean
  options: ModifierOption[]
}

export interface PublicModifierGroup extends Omit<ModifierGroup, "type"> {
  type: PublicModifierType
}

export interface OrderModifierSnapshot {
  removed: string[]
  sauces: string[]
  addons: Array<{ id: string; name: string; price: number }>
}

export interface ProductCustomization {
  removedOptionIds: string[]
  selectedOptionIds: string[]
  selectedExtraIds: string[]
  excludedIngredients: string[]
  modifiers: OrderModifierSnapshot
  notes: string
  unitPrice: number
}
