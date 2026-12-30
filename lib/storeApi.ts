import axios, { type AxiosResponse } from "axios"

export class StoreApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = "StoreApiError"
  }
}

function getErrorMessage(payload: unknown): string {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("message" in payload)
  ) {
    return "La solicitud no pudo completarse."
  }

  const { message } = payload
  if (Array.isArray(message)) return message.join(", ")
  return typeof message === "string"
    ? message
    : "La solicitud no pudo completarse."
}

export const storeApi = axios.create({
  baseURL: "/api/store",
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
})

export async function storeApiRequest<T>(
  request: () => Promise<AxiosResponse<T>>,
): Promise<T> {
  try {
    return (await request()).data
  } catch (error: unknown) {
    if (axios.isAxiosError<unknown>(error)) {
      if (error.response) {
        throw new StoreApiError(
          getErrorMessage(error.response.data),
          error.response.status,
        )
      }
      throw new StoreApiError(
        error.message || "No se pudo conectar con el servidor.",
        0,
      )
    }
    throw error
  }
}
