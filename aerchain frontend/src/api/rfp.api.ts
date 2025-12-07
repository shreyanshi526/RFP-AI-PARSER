import apiClient from './client'
import { API_ENDPOINTS } from './endpoints'
import { ApiResponse, RFP } from '@/types/api.types'

export const rfpApi = {
  create: async (naturalLanguageInput: string): Promise<RFP> => {
    const response = await apiClient.post<ApiResponse<RFP>>(
      API_ENDPOINTS.RFPS.CREATE,
      { naturalLanguageInput }
    )
    return response.data.data!
  },

  getAll: async (filters?: Record<string, any>): Promise<RFP[]> => {
    const response = await apiClient.get<ApiResponse<RFP[]>>(
      API_ENDPOINTS.RFPS.GET_ALL,
      { params: filters }
    )
    return response.data.data || []
  },

  getById: async (id: string): Promise<RFP> => {
    const response = await apiClient.get<ApiResponse<RFP>>(
      API_ENDPOINTS.RFPS.GET_BY_ID(id)
    )
    return response.data.data!
  },

  update: async (id: string, updateData: Partial<RFP>): Promise<RFP> => {
    const response = await apiClient.put<ApiResponse<RFP>>(
      API_ENDPOINTS.RFPS.UPDATE(id),
      updateData
    )
    return response.data.data!
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ENDPOINTS.RFPS.DELETE(id))
  },

  sendToVendors: async (id: string, vendorIds: string[]): Promise<RFP> => {
    const response = await apiClient.post<ApiResponse<RFP>>(
      API_ENDPOINTS.RFPS.SEND_TO_VENDORS(id),
      { vendorIds }
    )
    return response.data.data!
  },
}

