import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/types/category"
import { apiRequest } from "./client"

export const categoriesApi = {
  listPublic(signal?: AbortSignal) {
    return apiRequest<Category[]>("/categories", { signal })
  },

  listAdmin(search = "", signal?: AbortSignal) {
    const query = new URLSearchParams()
    if (search.trim()) query.set("search", search.trim())
    const queryString = query.toString()
    const suffix = queryString ? `?${queryString}` : ""
    return apiRequest<Category[]>(`/admin/categories${suffix}`, { signal })
  },

  create(input: CreateCategoryInput) {
    return apiRequest<Category>("/admin/categories", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },

  update(id: string, input: UpdateCategoryInput) {
    return apiRequest<Category>(`/admin/categories/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    })
  },

  remove(id: string) {
    return apiRequest<{ message: string }>(
      `/admin/categories/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    )
  },
}
