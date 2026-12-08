import type { components } from '../types/api.gen'

/** Contract `Error` body (docs/openapi.yaml). */
export type ApiErrorBody = components['schemas']['Error']

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorBody['code']
  readonly details?: ApiErrorBody['details']

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.code = body.code
    this.details = body.details
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null) return false
  const { code, message, details } = value as Record<string, unknown>
  const validDetails =
    details === undefined || (typeof details === 'object' && details !== null && !Array.isArray(details))
  return typeof code === 'string' && typeof message === 'string' && validDetails
}

export async function parseApiError(response: Response, parsedBody?: unknown): Promise<ApiError> {
  let body: unknown = parsedBody

  if (body === undefined && !response.bodyUsed) {
    try {
      body = await response.json()
    } catch {
      body = undefined
    }
  }

  if (isApiErrorBody(body)) return new ApiError(response.status, body)

  return new ApiError(response.status, {
    code: 'unknown_error',
    message: response.statusText || `HTTP ${response.status}`,
  })
}