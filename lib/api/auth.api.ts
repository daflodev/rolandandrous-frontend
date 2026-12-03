import type { AdminUser, LoginInput, LoginResponse } from "@/types/auth"
import { apiRequest } from "./client"

export const authApi = {
  login(input: LoginInput) {
    return apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },

  me() {
    return apiRequest<AdminUser>("/auth/me")
  },

  logout() {
    return apiRequest<{ message: string }>("/auth/logout", {
      method: "POST",
    })
  },
}
