"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { authApi } from "@/lib/api/auth.api"
import { ApiError } from "@/lib/api/client"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [confirmSessionReplacement, setConfirmSessionReplacement] = useState(false)

  async function submit(event?: FormEvent<HTMLFormElement>, force = false) {
    event?.preventDefault()
    setSubmitting(true)
    setError("")
    setConfirmSessionReplacement(false)

    try {
      await authApi.login({ email, password, ...(force ? { force: true } : {}) })
      await authApi.me()
      const requestedPath = new URLSearchParams(window.location.search).get("next")
      const safePath =
        requestedPath?.startsWith("/") && !requestedPath.startsWith("//")
          ? requestedPath
          : "/admin"
      router.replace(safePath)
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo iniciar sesión.")
      if (cause instanceof ApiError && cause.status === 409) {
        setConfirmSessionReplacement(true)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 py-12 text-zinc-900">
      <div className="w-full max-w-md space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-stone-600 transition-colors duration-300 ease-out hover:text-rose-700">
          <ArrowLeft className="h-4 w-4" />
          Volver al sitio
        </Link>
        <Card className="border-stone-200 bg-white">
          <CardHeader className="space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700">
              <KeyRound className="h-5 w-5" />
            </div>
            <CardTitle className="font-serif text-3xl text-zinc-900">Acceso administrativo</CardTitle>
            <CardDescription className="text-stone-600">
              Inicia sesión con las credenciales de administrador.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="text-xs uppercase tracking-[0.2em] text-stone-600">Correo electrónico</label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="border-stone-200 bg-stone-100 text-base"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-xs uppercase tracking-[0.2em] text-stone-600">Contraseña</label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="border-stone-200 bg-stone-100 text-base"
                />
              </div>
              {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
              {confirmSessionReplacement && (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 w-full border-rose-200 bg-transparent"
                  disabled={submitting}
                  onClick={() => void submit(undefined, true)}
                >
                  Cerrar la sesión anterior e ingresar
                </Button>
              )}
              <Button type="submit" className="min-h-11 w-full" disabled={submitting}>
                {submitting ? "Verificando..." : "Iniciar sesión"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
