export const PERMIT_STATUSES = ['UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const

export type PermitStatus = (typeof PERMIT_STATUSES)[number]

export type CreatePermitRequest = {
  citizenId: string
  businessName: string
  permitType: string
}

export type CreatePermitResponse = {
  permitId: string
}

export type Permit = {
  permitId: string
  citizenId?: string
  businessName: string
  permitType: string
  status: PermitStatus | string
  createdDate: string
}

export type UpdatePermitStatusRequest = {
  status: PermitStatus
}
