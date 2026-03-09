import type {
  CreatePermitRequest,
  CreatePermitResponse,
  Permit,
  UpdatePermitStatusRequest,
} from '../types/permit'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type JsonObject = Record<string, unknown>

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null

const getString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined

const toPermit = (payload: unknown): Permit => {
  const source = isObject(payload) ? payload : {}

  const permitId =
    getString(source.permitId) ?? getString(source.id) ?? 'Unavailable'

  return {
    permitId,
    citizenId: getString(source.citizenId),
    businessName: getString(source.businessName) ?? 'Unavailable',
    permitType: getString(source.permitType) ?? 'Unavailable',
    status: getString(source.status) ?? 'Unavailable',
    createdDate:
      getString(source.createdDate) ??
      getString(source.createdAt) ??
      'Unavailable',
  }
}

const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const data = (await response.json()) as unknown
    if (isObject(data)) {
      const message = getString(data.message) ?? getString(data.error)
      if (message) {
        return message
      }
    }
  } catch {}

  return `Request failed with status ${response.status}`
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status)
  }

  return (await response.json()) as T
}

export const createPermit = async (
  payload: CreatePermitRequest,
): Promise<CreatePermitResponse> => {
  const data = await request<unknown>('/permits', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  if (isObject(data)) {
    const permitId = getString(data.permitId) ?? getString(data.id)
    if (permitId) {
      return { permitId }
    }
  }

  return { permitId: 'Unavailable' }
}

export const getPermitById = async (permitId: string): Promise<Permit> => {
  const data = await request<unknown>(`/permits/${encodeURIComponent(permitId)}`)
  return toPermit(data)
}

export const getPermits = async (status?: string): Promise<Permit[]> => {
  const query = status ? `?status=${encodeURIComponent(status)}` : ''
  const data = await request<unknown[]>(`/permits${query}`)
  return Array.isArray(data) ? data.map(toPermit) : []
}

export const updatePermitStatus = async (
  permitId: string,
  payload: UpdatePermitStatusRequest,
): Promise<Permit> => {
  const data = await request<unknown>(
    `/permits/${encodeURIComponent(permitId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )

  return toPermit(data)
}

export { ApiError }
