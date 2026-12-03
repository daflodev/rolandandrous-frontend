import type { Product } from "@/types/product"
import { apiRequest } from "./client"
import { categoriesApi } from "./categories.api"

export const menuApi = {
  list(signal?: AbortSignal) {
    return apiRequest<Product[]>("/menu?page=1&limit=500", { signal })
  },

  categories(signal?: AbortSignal) {
    return categoriesApi.listPublic(signal)
  },
}
