import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { proposalApi } from '@/api/proposal.api'
import { useToast } from '@/components/common/Toaster'

export function useProposals(filters?: Record<string, any>) {
  return useQuery({
    queryKey: ['proposals', filters],
    queryFn: () => proposalApi.getAll(filters),
  })
}

export function useProposal(id: string | undefined) {
  return useQuery({
    queryKey: ['proposal', id],
    queryFn: () => proposalApi.getById(id!),
    enabled: !!id,
  })
}

export function useProposalsByRFP(rfpId: string | undefined) {
  return useQuery({
    queryKey: ['proposals', 'rfp', rfpId],
    queryFn: () => proposalApi.getByRFP(rfpId!),
    enabled: !!rfpId,
  })
}

export function useProposalComparison(rfpId: string | undefined) {
  return useQuery({
    queryKey: ['proposal-comparison', rfpId],
    queryFn: () => proposalApi.compare(rfpId!),
    enabled: !!rfpId,
  })
}

export function useParseProposal() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: (id: string) => proposalApi.parse(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['proposals'] })
      queryClient.invalidateQueries({ queryKey: ['proposal', data._id] })
      toast('Proposal parsed successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to parse proposal')
    },
  })
}

export function useEvaluateProposal() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: (id: string) => proposalApi.evaluate(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['proposals'] })
      queryClient.invalidateQueries({ queryKey: ['proposal', data._id] })
      queryClient.invalidateQueries({ queryKey: ['proposal-comparison'] })
      toast('Proposal evaluated successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to evaluate proposal')
    },
  })
}

export function useDeleteProposal() {
  const queryClient = useQueryClient()
  const { toast, error: toastError } = useToast()

  return useMutation({
    mutationFn: (id: string) => proposalApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proposals'] })
      toast('Proposal deleted successfully')
    },
    onError: (error: Error) => {
      toastError(error.message || 'Failed to delete proposal')
    },
  })
}

