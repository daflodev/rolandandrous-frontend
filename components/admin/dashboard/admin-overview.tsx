"use client"

import type { ReactNode } from "react"
import {
  AlertTriangle,
  Banknote,
  ClipboardList,
  RefreshCw,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAdminMetrics } from "@/hooks/use-admin-metrics"

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
})
const shortDate = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
})

export function AdminOverview() {
  const { metrics, loading, error, refresh } = useAdminMetrics()
  const sales = metrics?.salesByDate ?? []
  const topProducts = metrics?.topProducts ?? []

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-rose-700">
            Resumen del restaurante
          </p>
          <h1 className="mt-2 font-serif text-3xl text-zinc-900">Dashboard</h1>
          <p className="mt-2 text-stone-600">
            Rendimiento de ventas e inventario.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px] border-stone-200 bg-transparent"
          onClick={() => void refresh()}
          disabled={loading}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          {loading ? "Actualizando..." : "Actualizar"}
        </Button>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </p>
      )}

      <section aria-label="Indicadores clave" className="grid gap-4 md:grid-cols-3">
        <MetricCard
          title="Ingresos · últimos 7 días"
          value={loading ? <Skeleton className="h-8 w-32" /> : currency.format(metrics?.revenue.last7Days ?? 0)}
          detail={loading ? <Skeleton className="h-4 w-40" /> : `Últimos 30 días: ${currency.format(metrics?.revenue.last30Days ?? 0)}`}
          icon={<Banknote className="h-5 w-5" />}
        />
        <MetricCard
          title="Pedidos válidos"
          value={loading ? <Skeleton className="h-8 w-20" /> : String(metrics?.validOrderCount ?? 0)}
          detail={loading ? <Skeleton className="h-4 w-40" /> : "Total histórico de pedidos no cancelados"}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <MetricCard
          title="Alertas de stock bajo"
          value={loading ? <Skeleton className="h-8 w-20" /> : String(metrics?.lowStockProductCount ?? 0)}
          detail={loading ? <Skeleton className="h-4 w-40" /> : "Productos en o bajo su stock mínimo"}
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl text-zinc-900">
              Ingresos diarios
            </CardTitle>
            <CardDescription className="text-stone-600">
              Ventas agrupadas por fecha
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sales.length > 0 ? (
              <div
                className="h-[300px] w-full"
                role="img"
                aria-label="Gráfica interactiva de ingresos diarios"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={sales}
                    margin={{ top: 8, right: 12, left: 8, bottom: 8 }}
                  >
                    <CartesianGrid stroke="#ffffff12" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value: string) =>
                        shortDate.format(new Date(`${value}T00:00:00`))
                      }
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                      axisLine={{ stroke: "#ffffff20" }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(value: number) =>
                        `$${Math.round(value / 1000)}k`
                      }
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#0f172a",
                        border: "1px solid #ffffff20",
                        borderRadius: 8,
                      }}
                      labelStyle={{ color: "#e2e8f0" }}
                      formatter={(value) => [currency.format(Number(value)), "Ingresos"]}
                      labelFormatter={(value) =>
                        shortDate.format(new Date(`${value}T00:00:00`))
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      name="Ingresos"
                      stroke="#e11d48"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "#e11d48" }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <ChartEmpty loading={loading} message="Aún no hay ventas para mostrar." />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl text-zinc-900">
              Platos más vendidos
            </CardTitle>
            <CardDescription className="text-stone-600">
              Los cinco productos con mayor venta
            </CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length > 0 ? (
              <div
                className="h-[300px] w-full"
                role="img"
                aria-label="Gráfica interactiva de los cinco platos más vendidos"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topProducts.slice(0, 5)}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid stroke="#ffffff12" horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={120}
                      tick={{ fill: "#cbd5e1", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#0f172a",
                        border: "1px solid #ffffff20",
                        borderRadius: 8,
                      }}
                      labelStyle={{ color: "#e2e8f0" }}
                      formatter={(value) => [Number(value), "Unidades"]}
                    />
                    <Bar
                      dataKey="quantitySold"
                      name="Unidades vendidas"
                      fill="#e11d48"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <ChartEmpty loading={loading} message="Aún no hay platos vendidos." />
            )}
          </CardContent>
        </Card>
      </section>

      {metrics && metrics.lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl text-zinc-900">
              Alertas de inventario
            </CardTitle>
            <CardDescription className="text-stone-600">
              Platos en o por debajo de su mínimo de existencias.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.lowStockProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-100 p-3"
              >
                <span className="truncate text-sm text-stone-600">{product.name}</span>
                <span className="shrink-0 text-sm text-rose-700">
                  {product.stock} / mín. {product.minStock}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function MetricCard({
  title,
  value,
  detail,
  icon,
}: {
  title: string
  value: ReactNode
  detail: ReactNode
  icon: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="space-y-2">
          <CardDescription className="text-xs uppercase tracking-[0.15em] text-stone-600">
            {title}
          </CardDescription>
          <CardTitle className="font-serif text-2xl text-zinc-900">{value}</CardTitle>
        </div>
        <span className="text-rose-700">{icon}</span>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-stone-600">{detail}</p>
      </CardContent>
    </Card>
  )
}

function ChartEmpty({
  loading,
  message,
}: {
  loading: boolean
  message: string
}) {
  return (
    <div className="flex h-[300px] items-center justify-center text-sm text-stone-600">
      {loading ? (
        <div className="flex h-full w-full items-end gap-3 p-4" aria-label="Cargando datos de gráfica">
          {[45, 70, 52, 86, 62, 95, 55, 74].map((height, index) => (
            <Skeleton
              key={index}
              className="flex-1 rounded-t-sm rounded-b-none"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      ) : (
        message
      )}
    </div>
  )
}
