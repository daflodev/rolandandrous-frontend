export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  displayOrder: number
  isActive: boolean
  _count?: {
    items: number
  }
}

export interface CreateCategoryInput {
  name: string
  slug: string
  description?: string | null
  displayOrder?: number
  isActive?: boolean
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>
