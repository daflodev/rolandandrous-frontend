import type { Category } from "./category"
import type { ModifierGroup, PublicModifierGroup } from "./modifier"

export type { Category } from "./category"

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  stock: number
  minStock: number
  maxQuantityPerOrder: number
  deliveryAvailable: boolean
  availableFrom: string | null
  availableTo: string | null
  isActive: boolean
  isDeleted: boolean
  categoryId: string
  category: Category
  modifierGroups?: ModifierGroup[]
  createdAt: string
  updatedAt: string
}

export interface PublicRecipeItem {
  id: string
  ingredientId: string
  isRemovable: true
  ingredient: {
    id: string
    name: string
    unitMeasure?: string | null
  }
}

export interface PublicMenuProduct
  extends Omit<Product, "maxQuantityPerOrder" | "modifierGroups"> {
  stock_quantity: number
  trackStock: boolean
  maxQuantityPerOrder: number | null
  recipeItems: PublicRecipeItem[]
  modifierGroups?: PublicModifierGroup[]
}

export function getProductQuantityLimit(
  product: Pick<
    PublicMenuProduct,
    "stock_quantity" | "trackStock" | "maxQuantityPerOrder"
  >,
): number | null {
  const limits = [
    product.maxQuantityPerOrder,
    product.trackStock ? product.stock_quantity : null,
  ].filter((limit): limit is number => limit !== null)
  return limits.length > 0 ? Math.min(...limits) : null
}

export interface CreateProductInput {
  name: string
  categoryId: string
  description?: string
  price: number
  imageUrl?: string
  stock: number
  minStock: number
  maxQuantityPerOrder: number
  deliveryAvailable: boolean
  availableFrom?: string | null
  availableTo?: string | null
  isActive: boolean
}

export type UpdateProductInput = Partial<CreateProductInput>
