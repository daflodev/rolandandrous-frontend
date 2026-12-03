import type { CreateOrderInput, Order } from "@/types/order"
import { apiRequest } from "./client"

export const ordersApi = {
  create(input: CreateOrderInput) {
    return apiRequest<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },
}
