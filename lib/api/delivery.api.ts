import type { DeliveryQuote, DeliveryQuoteInput } from "@/types/delivery"
import { apiRequest } from "./client"

export const deliveryApi = {
  quote(input: DeliveryQuoteInput) {
    return apiRequest<DeliveryQuote>("/delivery/quote", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },
}
