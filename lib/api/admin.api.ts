import type { KdsOrder, Order, OrderStatus } from "@/types/order"
import type { DashboardMetrics } from "@/types/metrics"
import type {
  AdminSettingsResponse,
  UpdateSettingsInput,
} from "@/types/settings"
import type {
  CreateProductInput,
  Product,
  UpdateProductInput,
} from "@/types/product"
import type { ModifierGroup, ModifierType } from "@/types/modifier"
import { apiRequest } from "./client"

export const adminApi = {
  listProducts(signal?: AbortSignal) {
    return apiRequest<Product[]>("/admin/products", { signal })
  },

  createProduct(input: CreateProductInput) {
    return apiRequest<Product>("/admin/products", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },

  updateProduct(id: string, input: UpdateProductInput) {
    return apiRequest<Product>(`/admin/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    })
  },

  deleteProduct(id: string) {
    return apiRequest<{ message: string }>(
      `/admin/products/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    )
  },

  createModifierGroup(
    productId: string,
    input: {
      name: string
      type: ModifierType
      minSelect: number
      maxSelect: number | null
      displayOrder: number
      options: Array<{ name: string; price: number; isDefault: boolean; isActive: boolean }>
    },
  ) {
    return apiRequest<ModifierGroup>(
      `/admin/products/${encodeURIComponent(productId)}/modifiers`,
      { method: "POST", body: JSON.stringify(input) },
    )
  },

  updateModifierGroup(
    groupId: string,
    input: {
      name: string
      type: ModifierType
      minSelect: number
      maxSelect: number | null
      displayOrder: number
      options: Array<{
        id?: string
        name: string
        price: number
        isDefault: boolean
        isActive: boolean
      }>
      deletedOptionIds: string[]
    },
  ) {
    return apiRequest<ModifierGroup>(
      `/admin/modifiers/${encodeURIComponent(groupId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    )
  },

  deleteModifierGroup(groupId: string) {
    return apiRequest<{ message: string }>(
      `/admin/modifiers/${encodeURIComponent(groupId)}`,
      { method: "DELETE" },
    )
  },

  createBurgerModifierPreset(productId: string) {
    return apiRequest<ModifierGroup[]>(
      `/admin/products/${encodeURIComponent(productId)}/modifiers/preset-burger`,
      { method: "POST" },
    )
  },

  metrics(signal?: AbortSignal) {
    return apiRequest<DashboardMetrics>("/admin/metrics", { signal })
  },

  listOrders(signal?: AbortSignal) {
    return apiRequest<Order[]>("/admin/orders?page=1&limit=100", { signal })
  },

  listKdsOrders(signal?: AbortSignal) {
    return apiRequest<KdsOrder[]>("/admin/orders/kds", { signal })
  },

  updateOrderStatus(id: string, status: OrderStatus) {
    return apiRequest<Order>(
      `/admin/orders/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
    )
  },

  settings() {
    return apiRequest<AdminSettingsResponse>("/admin/settings")
  },

  updateSettings(input: UpdateSettingsInput) {
    return apiRequest<AdminSettingsResponse>("/admin/settings", {
      method: "PATCH",
      body: JSON.stringify(input),
    })
  },
}
