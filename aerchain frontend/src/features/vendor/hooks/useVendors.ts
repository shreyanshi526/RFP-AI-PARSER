import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { vendorApi } from '@/api/vendor.api'
import { Vendor } from '@/types/api.types'
import { useToast } from '@/components/common/Toaster'

export function useVendors(filters?: Record<string, any>) {
  return useQuery({
    queryKey: ['vendors', filters],
    queryFn: () => vendorApi.getAll(filters),
  })
}

export function useVendor(id: string | undefined) {
  return useQuery({
    queryKey: ['vendor', id],
    queryFn: () => vendorApi.getById(id!),
    enabled: !!id,
  })
}

export function useCreateVendor() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: (vendorData: Omit<Vendor, '_id' | 'createdAt' | 'updatedAt'>) =>
      vendorApi.create(vendorData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] })
      toast('Vendor created successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to create vendor')
    },
  })
}

export function useUpdateVendor() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Vendor> }) =>
      vendorApi.update(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] })
      queryClient.invalidateQueries({ queryKey: ['vendor', data._id] })
      toast('Vendor updated successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to update vendor')
    },
  })
}

export function useDeleteVendor() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: (id: string) => vendorApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] })
      toast('Vendor deleted successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to delete vendor')
    },
  })
}

