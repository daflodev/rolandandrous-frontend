import axios, { type AxiosResponse } from "axios"

function normalizeApiBaseUrl(value: string | undefined): string {
  const configuredUrl = (value || "http://localhost:4000").trim().replace(/\/+$/, "")
  const withoutDuplicateApiSuffix = configuredUrl.replace(/(?:\/api)+$/i, "")
  return `${withoutDuplicateApiSuffix}/api`
}

export const API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL)
export const RESTAURANT_SLUG =
  process.env.NEXT_PUBLIC_RESTAURANT_SLUG?.trim() || "roland-and-rous"

function normalizeApiPath(path: string): string {
  const normalizedPath = path
    .replace(/^\/+/, "")
    .replace(/^(?:api\/)+/i, "")
    .replace(/^api$/i, "")
  return `/${normalizedPath}`
}

function getErrorMessage(payload: unknown): string {
  if (typeof payload !== "object" || payload === null || !("message" in payload)) {
    return "La solicitud no pudo completarse."
  }

  const { message } = payload
  if (Array.isArray(message)) return message.join(", ")
  return typeof message === "string" ? message : "La solicitud no pudo completarse."
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

function normalizeError(error: unknown): Error {
  if (error instanceof ApiError) return error
  if (axios.isAxiosError<unknown>(error)) {
    if (error.response) {
      return new ApiError(
        getErrorMessage(error.response.data),
        error.response.status,
      )
    }
    return new ApiError(
      error.message || "No se pudo conectar con el servidor.",
      0,
    )
  }
  return error instanceof Error
    ? error
    : new Error("La solicitud no pudo completarse.")
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeError(error)),
)

interface InFlightGet {
  controller: AbortController
  promise: Promise<unknown>
  subscribers: number
  settled: boolean
}

const inFlightGets = new Map<string, InFlightGet>()

function abortError(signal?: AbortSignal | null): Error {
  return signal?.reason instanceof Error
    ? signal.reason
    : new DOMException("La solicitud fue cancelada.", "AbortError")
}

function requestKey(path: string, headers: Headers): string {
  const normalizedHeaders = [...headers.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, value]) => `${name}:${value}`)
    .join("\n")
  return `${API_BASE_URL}${path}\n${normalizedHeaders}`
}

function toAxiosHeaders(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {}
  headers.forEach((value, name) => {
    result[name] = value
  })
  return result
}

function createInFlightGet(
  key: string,
  path: string,
  headers: Headers,
): InFlightGet {
  const controller = new AbortController()
  const entry: InFlightGet = {
    controller,
    promise: Promise.resolve(),
    subscribers: 0,
    settled: false,
  }

  entry.promise = apiClient
    .get<unknown>(path, {
      headers: toAxiosHeaders(headers),
      signal: controller.signal,
      withCredentials: true,
    })
    .then((response: AxiosResponse<unknown>) => response.data)
    .finally(() => {
      entry.settled = true
      if (inFlightGets.get(key) === entry) inFlightGets.delete(key)
    })

  inFlightGets.set(key, entry)
  return entry
}

function subscribeToGet(
  entry: InFlightGet,
  signal?: AbortSignal | null,
): Promise<unknown> {
  if (signal?.aborted) return Promise.reject(abortError(signal))
  entry.subscribers += 1

  return new Promise((resolve, reject) => {
    let released = false
    const release = () => {
      if (released) return
      released = true
      signal?.removeEventListener("abort", onAbort)
      entry.subscribers -= 1
      if (entry.subscribers === 0 && !entry.settled) {
        entry.controller.abort()
      }
    }
    const onAbort = () => {
      release()
      reject(abortError(signal))
    }

    signal?.addEventListener("abort", onAbort, { once: true })
    entry.promise.then(
      (result) => {
        if (signal?.aborted) reject(abortError(signal))
        else resolve(result)
        release()
      },
      (error: unknown) => {
        reject(error)
        release()
      },
    )
  })
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  if (init.signal?.aborted) throw abortError(init.signal)

  const normalizedPath = normalizeApiPath(path)
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }

  const method = (init.method ?? "GET").toUpperCase()
  if (method === "GET") {
    const key = requestKey(normalizedPath, headers)
    let entry = inFlightGets.get(key)
    if (!entry || entry.controller.signal.aborted) {
      entry = createInFlightGet(key, normalizedPath, headers)
    }
    return (await subscribeToGet(entry, init.signal)) as T
  }

  const response = await apiClient.request<T>({
    url: normalizedPath,
    method,
    data: init.body,
    headers: toAxiosHeaders(headers),
    signal: init.signal ?? undefined,
    withCredentials: true,
  })
  return response.data
}
