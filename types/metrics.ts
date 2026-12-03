export interface SalesByDate {
  date: string
  revenue: number
  orders: number
}

export interface TopProduct {
  productId: string
  name: string
  quantitySold: number
}

export interface LowStockProduct {
  id: string
  name: string
  stock: number
  minStock: number
  isActive: boolean
}

export interface DashboardMetrics {
  revenue: {
    last7Days: number
    last30Days: number
  }
  validOrderCount: number
  lowStockProductCount: number
  salesByDate: SalesByDate[]
  topProducts: TopProduct[]
  lowStockProducts: LowStockProduct[]
}
