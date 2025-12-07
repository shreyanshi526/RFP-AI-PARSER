export const API_ENDPOINTS = {
  RFPS: {
    BASE: '/api/rfps',
    CREATE: '/api/rfps',
    CREATE_STREAM: '/api/rfps/create/stream',
    GET_ALL: '/api/rfps',
    GET_BY_ID: (id: string) => `/api/rfps/${id}`,
    UPDATE: (id: string) => `/api/rfps/${id}`,
    DELETE: (id: string) => `/api/rfps/${id}`,
    SEND_TO_VENDORS: (id: string) => `/api/rfps/${id}/send`,
  },
  VENDORS: {
    BASE: '/api/vendors',
    CREATE: '/api/vendors',
    GET_ALL: '/api/vendors',
    GET_BY_ID: (id: string) => `/api/vendors/${id}`,
    UPDATE: (id: string) => `/api/vendors/${id}`,
    DELETE: (id: string) => `/api/vendors/${id}`,
  },
  PROPOSALS: {
    BASE: '/api/proposals',
    CREATE: '/api/proposals',
    GET_ALL: '/api/proposals',
    GET_BY_ID: (id: string) => `/api/proposals/${id}`,
    GET_BY_RFP: (rfpId: string) => `/api/proposals/rfp/${rfpId}`,
    COMPARE: (rfpId: string) => `/api/proposals/rfp/${rfpId}/compare`,
    PARSE: (id: string) => `/api/proposals/${id}/parse`,
    EVALUATE: (id: string) => `/api/proposals/${id}/evaluate`,
    UPDATE: (id: string) => `/api/proposals/${id}`,
    DELETE: (id: string) => `/api/proposals/${id}`,
  },
} as const

