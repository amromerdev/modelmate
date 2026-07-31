import { getAuthToken } from "./supabase"

// Base URL of the Flask backend
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export interface RequestOptions {
  /** Body sent as JSON; implies a POST unless `method` says otherwise. */
  body?: unknown
  method?: string
  /** Attach the Supabase access token. Defaults to true. */
  auth?: boolean
  credentials?: RequestCredentials
  signal?: AbortSignal
}

/**
 * Fetch `url` and parse the JSON body, throwing "<errorLabel>: <status>" when
 * the response is not ok.
 */
export const fetchJson = async <T = any>(
  url: string,
  errorLabel: string,
  { body, method, auth = true, credentials, signal }: RequestOptions = {},
): Promise<T> => {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers["Content-Type"] = "application/json"
  if (auth) headers.Authorization = `Bearer ${await getAuthToken()}`

  const response = await fetch(url, {
    method: method || (body !== undefined ? "POST" : "GET"),
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials,
    signal,
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(`${errorLabel}: ${detail || response.statusText || response.status}`)
  }

  return response.json()
}

/** Same as `fetchJson`, but `path` is resolved against the backend API URL. */
export const apiFetch = <T = any>(path: string, errorLabel: string, options?: RequestOptions) =>
  fetchJson<T>(`${API_URL}${path}`, errorLabel, options)
