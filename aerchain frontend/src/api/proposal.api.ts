import apiClient from './client'
import { API_ENDPOINTS } from './endpoints'
import { ApiResponse, Proposal, ProposalComparison } from '@/types/api.types'

export const proposalApi = {
  create: async (proposalData: Omit<Proposal, '_id' | 'createdAt' | 'updatedAt'>): Promise<Proposal> => {
    const response = await apiClient.post<ApiResponse<Proposal>>(
      API_ENDPOINTS.PROPOSALS.CREATE,
      proposalData
    )
    return response.data.data!
  },

  getAll: async (filters?: Record<string, any>): Promise<Proposal[]> => {
    const response = await apiClient.get<ApiResponse<Proposal[]>>(
      API_ENDPOINTS.PROPOSALS.GET_ALL,
      { params: filters }
    )
    return response.data.data || []
  },

  getById: async (id: string): Promise<Proposal> => {
    const response = await apiClient.get<ApiResponse<Proposal>>(
      API_ENDPOINTS.PROPOSALS.GET_BY_ID(id)
    )
    return response.data.data!
  },

  getByRFP: async (rfpId: string): Promise<Proposal[]> => {
    const response = await apiClient.get<ApiResponse<Proposal[]>>(
      API_ENDPOINTS.PROPOSALS.GET_BY_RFP(rfpId)
    )
    return response.data.data || []
  },

  parse: async (id: string): Promise<Proposal> => {
    const response = await apiClient.post<ApiResponse<Proposal>>(
      API_ENDPOINTS.PROPOSALS.PARSE(id)
    )
    return response.data.data!
  },

  evaluate: async (id: string): Promise<Proposal> => {
    const response = await apiClient.post<ApiResponse<Proposal>>(
      API_ENDPOINTS.PROPOSALS.EVALUATE(id)
    )
    return response.data.data!
  },

  compare: async (rfpId: string): Promise<ProposalComparison> => {
    const response = await apiClient.get<ApiResponse<ProposalComparison>>(
      API_ENDPOINTS.PROPOSALS.COMPARE(rfpId)
    )
    return response.data.data!
  },

  update: async (id: string, updateData: Partial<Proposal>): Promise<Proposal> => {
    const response = await apiClient.put<ApiResponse<Proposal>>(
      API_ENDPOINTS.PROPOSALS.UPDATE(id),
      updateData
    )
    return response.data.data!
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(API_ENDPOINTS.PROPOSALS.DELETE(id))
  },
}

