import type { Category } from "@/types/category"
import type {
  ModifierOption,
  PublicModifierGroup,
  PublicModifierType,
} from "@/types/modifier"
import type { PublicRestaurant } from "@/types/menu"
import type { Product, PublicMenuProduct } from "@/types/product"
import { RESTAURANT_SLUG, apiRequest } from "./client"
import { categoriesApi } from "./categories.api"

interface RawIngredient {
  id: string
  name: string
  unitMeasure?: string | null
}

interface RawRecipeItem {
  id: string
  ingredientId: string
  isRemovable: boolean
  ingredient: RawIngredient
}

interface RawModifierOption {
  id: string
  groupId: string
  name: string
  extraPrice: number | string
  isDefault: boolean
  isActive: boolean
  ingredientId?: string | null
  ingredient?: RawIngredient | null
}

interface RawModifierRelation {
  modifierGroup: {
    id: string
    name: string
    type: PublicModifierType
    displayOrder: number
    isRequired: boolean
    minSelection: number
    maxSelection: number | null
    options: RawModifierOption[]
  }
}

interface RawMenuProduct {
  id: string
  name: string
  description: string | null
  price: number | string
  imageUrl: string | null
  stock_quantity: number
  minStock: number
  trackStock: boolean
  maxQuantityPerOrder: number | null
  deliveryAvailable: boolean
  availableFrom: string | null
  availableTo: string | null
  isActive: boolean
  deletedAt: string | null
  categoryId: string
  options?: unknown
  recipeItems: RawRecipeItem[]
  modifierGroups: RawModifierRelation[]
  createdAt: string
  updatedAt: string
}

interface RawMenuCategory {
  id: string
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  products: RawMenuProduct[]
}

interface RawRestaurantSettings {
  address: string | null
  phone: string | null
  latitude: number | null
  longitude: number | null
  deliveryEnabled: boolean
  maxDeliveryDistanceKm: number
  minOrderForDelivery: number | string
  freeDeliveryFrom: number | string | null
  financeConfig: unknown
}

interface RawPublicMenu {
  id: string
  name: string
  settings: RawRestaurantSettings | null
  categories: RawMenuCategory[]
  paymentMethods?: Array<{ value: string; label: string }>
}

export interface PublicMenuData {
  categories: Category[]
  products: PublicMenuProduct[]
  restaurant: PublicRestaurant
}

function toNumber(value: number | string, field: string): number {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    throw new Error(`El campo ${field} recibido del menú no es válido.`)
  }
  return parsed
}

function mapModifierOption(option: RawModifierOption): ModifierOption {
  const extraPrice = toNumber(option.extraPrice, "extraPrice")
  return {
    id: option.id,
    groupId: option.groupId,
    name: option.name,
    price: extraPrice,
    extraPrice,
    isDefault: option.isDefault,
    isActive: option.isActive,
    ingredientId: option.ingredientId ?? null,
    ingredient: option.ingredient
      ? { id: option.ingredient.id, name: option.ingredient.name }
      : null,
  }
}

function mapProduct(
  product: RawMenuProduct,
  category: Category,
): PublicMenuProduct {
  const mappedProduct: Omit<
    PublicMenuProduct,
    "stock_quantity" | "trackStock" | "recipeItems" | "modifierGroups"
  > = {
    id: product.id,
    name: product.name,
    description: product.description,
    price: toNumber(product.price, "price"),
    imageUrl: product.imageUrl,
    stock: product.stock_quantity,
    minStock: product.minStock,
    maxQuantityPerOrder: product.maxQuantityPerOrder,
    deliveryAvailable: product.deliveryAvailable,
    availableFrom: product.availableFrom,
    availableTo: product.availableTo,
    isActive: product.isActive,
    isDeleted: product.deletedAt !== null,
    categoryId: product.categoryId,
    category,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  }
  const modifierGroups: PublicModifierGroup[] = product.modifierGroups.map(
    ({ modifierGroup }) => ({
      id: modifierGroup.id,
      productId: product.id,
      name: modifierGroup.name,
      type: modifierGroup.type,
      minSelect: modifierGroup.minSelection,
      maxSelect: modifierGroup.maxSelection,
      displayOrder: modifierGroup.displayOrder,
      isRequired: modifierGroup.isRequired,
      options: modifierGroup.options.map(mapModifierOption),
    }),
  )

  return {
    ...mappedProduct,
    stock_quantity: product.stock_quantity,
    trackStock: product.trackStock,
    maxQuantityPerOrder: product.maxQuantityPerOrder,
    recipeItems: product.recipeItems
      .filter((item) => item.isRemovable)
      .map((item) => ({
        id: item.id,
        ingredientId: item.ingredientId,
        isRemovable: true,
        ingredient: item.ingredient,
      })),
    modifierGroups,
  }
}

function mapRestaurant(menu: RawPublicMenu, slug: string): PublicRestaurant {
  const settings = menu.settings
  const paymentMethods = (menu.paymentMethods ?? []).filter(
    (method): method is PublicRestaurant["paymentMethods"][number] =>
      [
        "CASH",
        "NEQUI",
        "DAVIPLATA",
        "TRANSFER",
        "CARD",
        "WOMPI_WIDGET",
        "WOMPI_QR",
      ].includes(method.value),
  )

  return {
    id: menu.id,
    slug,
    name: menu.name,
    address: settings?.address ?? null,
    phone: settings?.phone ?? null,
    latitude: settings?.latitude ?? null,
    longitude: settings?.longitude ?? null,
    deliveryEnabled: settings?.deliveryEnabled ?? false,
    maxDeliveryDistanceKm: settings?.maxDeliveryDistanceKm ?? 0,
    minOrderForDelivery: settings
      ? toNumber(settings.minOrderForDelivery, "minOrderForDelivery")
      : 0,
    freeDeliveryFrom:
      settings?.freeDeliveryFrom === null || settings?.freeDeliveryFrom === undefined
        ? null
        : toNumber(settings.freeDeliveryFrom, "freeDeliveryFrom"),
    paymentMethods,
  }
}

function adaptPublicMenu(menu: RawPublicMenu, slug: string): PublicMenuData {
  const categories = menu.categories.map((category, displayOrder) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    displayOrder,
    isActive: true,
  }))
  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  )
  const products = menu.categories.flatMap((category) => {
    const mappedCategory = categoryById.get(category.id)
    if (!mappedCategory) return []
    return category.products.map((product) =>
      mapProduct(product, mappedCategory),
    )
  })

  return {
    categories,
    products,
    restaurant: mapRestaurant(menu, slug),
  }
}

export const menuApi = {
  list(signal?: AbortSignal) {
    return apiRequest<Product[]>("/menu?page=1&limit=500", { signal })
  },

  categories(signal?: AbortSignal) {
    return categoriesApi.listPublic(signal)
  },

  full(slug = RESTAURANT_SLUG, signal?: AbortSignal) {
    const normalizedSlug = encodeURIComponent(slug)
    return apiRequest<RawPublicMenu>(
      `/public/${normalizedSlug}/menu/full`,
      { signal },
    ).then((menu) => adaptPublicMenu(menu, slug))
  },
}
