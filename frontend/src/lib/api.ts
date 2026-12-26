const TOKEN_KEY = 'ali_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`/api${path}`, { ...options, headers })
  } catch {
    throw new ApiError(
      'Cannot reach the server. Start the backend first: cd backend && mvn spring-boot:run',
      0,
    )
  }

  const text = await response.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const body = data as { message?: string; error?: string } | null
    const message = body?.message || body?.error || `Request failed (${response.status})`
    throw new ApiError(message, response.status)
  }
  if (data === null) {
    throw new ApiError(
      'The server returned an unexpected response. Make sure the backend is running on port 8080.',
      response.status,
    )
  }
  return data as T
}
