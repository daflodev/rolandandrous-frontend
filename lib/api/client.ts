const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/$/, "")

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

function parseResponse(response: Response): Promise<unknown> {
  return response.text().then((responseText) => {
    let payload: unknown = null
    if (responseText) {
      try {
        payload = JSON.parse(responseText) as unknown
      } catch {
        payload = responseText
      }
    }

    if (!response.ok) {
      throw new ApiError(getErrorMessage(payload), response.status)
    }

    return response.status === 204 || payload === null ? undefined : payload
  })
}

function requestKey(url: string, headers: Headers): string {
  const normalizedHeaders = [...headers.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, value]) => `${name}:${value}`)
    .join("\n")
  return `${url}\n${normalizedHeaders}`
}

function createInFlightGet(
  key: string,
  url: string,
  init: RequestInit,
  headers: Headers,
): InFlightGet {
  const controller = new AbortController()
  const entry: InFlightGet = {
    controller,
    promise: Promise.resolve(),
    subscribers: 0,
    settled: false,
  }

  entry.promise = fetch(url, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
    signal: controller.signal,
  })
    .then(parseResponse)
    .finally(() => {
      entry.settled = true
      if (inFlightGets.get(key) === entry) inFlightGets.delete(key)
    })

  inFlightGets.set(key, entry)
  return entry
}

function subscribeToGet(
  entry: InFlightGet,
  signal?: AbortSignal,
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
  const headers = new Headers(init.headers)
  headers.set("Accept", "application/json")
  if (init.body && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json")
  }

  const url = `${API_BASE_URL}${path}`
  const method = (init.method ?? "GET").toUpperCase()
  if (method === "GET") {
    const { signal, ...requestInit } = init
    const key = requestKey(url, headers)
    let entry = inFlightGets.get(key)
    if (!entry || entry.controller.signal.aborted) {
      entry = createInFlightGet(key, url, requestInit, headers)
    }
    return (await subscribeToGet(entry, signal ?? undefined)) as T
  }

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  })
  return (await parseResponse(response)) as T
}
