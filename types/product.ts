import type { Category } from "./category"
import type { ModifierGroup } from "./modifier"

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
