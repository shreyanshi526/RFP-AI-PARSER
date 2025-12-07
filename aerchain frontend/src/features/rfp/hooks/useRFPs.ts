import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { rfpApi } from '@/api/rfp.api'
import { RFP } from '@/types/api.types'
import { useToast } from '@/components/common/Toaster'

export function useRFPs(filters?: Record<string, any>) {
  return useQuery({
    queryKey: ['rfps', filters],
    queryFn: () => rfpApi.getAll(filters),
  })
}

export function useRFP(id: string | undefined) {
  return useQuery({
    queryKey: ['rfp', id],
    queryFn: () => rfpApi.getById(id!),
    enabled: !!id,
  })
}

export function useUpdateRFP() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<RFP> }) =>
      rfpApi.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['rfps'] })
      queryClient.invalidateQueries({ queryKey: ['rfp', data._id] })
      const wasSent = data.status === 'sent' && data.sentVendors && data.sentVendors.length > 0
      toast(wasSent ? 'RFP updated. Update emails sent to vendors.' : 'RFP updated successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to update RFP')
    },
  })
}

export function useDeleteRFP() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: (id: string) => rfpApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rfps'] })
      toast('RFP deleted successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to delete RFP')
    },
  })
}

export function useSendRFPToVendors() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: ({ id, vendorIds }: { id: string; vendorIds: string[] }) =>
      rfpApi.sendToVendors(id, vendorIds),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['rfps'] })
      queryClient.invalidateQueries({ queryKey: ['rfp', data._id] })
      toast('RFP sent to vendors successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to send RFP')
    },
  })
}

