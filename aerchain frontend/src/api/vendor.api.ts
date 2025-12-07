import apiClient from './client'
import { API_ENDPOINTS } from './endpoints'
import { ApiResponse, Vendor } from '@/types/api.types'

export const vendorApi = {
  create: async (vendorData: Omit<Vendor, '_id' | 'createdAt' | 'updatedAt'>): Promise<Vendor> => {
    const response = await apiClient.post<ApiResponse<Vendor>>(
      API_ENDPOINTS.VENDORS.CREATE,
      vendorData
    )
    return response.data.data!
  },

  getAll: async (filters?: Record<string, any>): Promise<Vendor[]> => {
    const response = await apiClient.get<ApiResponse<Vendor[]>>(
      API_ENDPOINTS.VENDORS.GET_ALL,
      { params: filters }
    )
    return response.data.data || []
  },

  getById: async (id: string): Promise<Vendor> => {
    const response = await apiClient.get<ApiResponse<Vendor>>(
      API_ENDPOINTS.VENDORS.GET_BY_ID(id)
    )
    return response.data.data!
  },

  update: async (id: string, updateData: Partial<Vendor>): Promise<Vendor> => {
    const response = await apiClient.put<ApiResponse<Vendor>>(
      API_ENDPOINTS.VENDORS.UPDATE(id),
      updateData
    )
    return response.data.data!
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ENDPOINTS.VENDORS.DELETE(id))
  },
}

