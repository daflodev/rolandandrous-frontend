import type { Order } from "@/types/order"

export function getOrderFulfillmentLabel(order: Pick<Order, "deliveryType" | "tableNumber">) {
  if (order.deliveryType === "DINE_IN") {
    return order.tableNumber
      ? `PARA AQUÍ · Mesa ${order.tableNumber}`
      : "PARA AQUÍ"
  }
  return order.deliveryType === "PICKUP" ? "PARA LLEVAR" : "DOMICILIO"
}
