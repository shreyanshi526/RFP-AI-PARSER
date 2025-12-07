export const RFP_STATUSES = ['draft', 'sent', 'closed', 'awarded'] as const
export const VENDOR_STATUSES = ['active', 'inactive'] as const
export const PROPOSAL_STATUSES = ['received', 'parsed', 'evaluated'] as const

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

