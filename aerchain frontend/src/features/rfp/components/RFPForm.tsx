import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useUpdateRFP, useRFP } from '../hooks/useRFPs'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useEffect } from 'react'

const rfpSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  requirements: z.array(z.string()).optional(),
  budget: z.number().min(0, 'Budget must be positive').optional(),
  currency: z.string().default('USD'),
  deadline: z.string().optional(),
  deliveryDate: z.string().optional(),
  paymentTerms: z.string().optional(),
  warranty: z.string().optional(),
  status: z.enum(['draft', 'sent', 'closed', 'awarded']).default('draft'),
})

type RFPFormData = z.infer<typeof rfpSchema>

interface RFPFormProps {
  rfpId: string
  onSuccess?: () => void
}

export default function RFPForm({ rfpId, onSuccess }: RFPFormProps) {
  const { data: rfp } = useRFP(rfpId)
  const updateRFP = useUpdateRFP()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<RFPFormData>({
    resolver: zodResolver(rfpSchema),
    defaultValues: {
      currency: 'USD',
      status: 'draft',
      requirements: [],
    },
  })

  const requirements = watch('requirements') || []

  useEffect(() => {
    if (rfp) {
      // Format dates for date input (YYYY-MM-DD)
      const formatDateForInput = (dateString?: string) => {
        if (!dateString) return ''
        try {
          const date = new Date(dateString)
          return date.toISOString().split('T')[0]
        } catch {
          return ''
        }
      }

      reset({
        title: rfp.title,
        description: rfp.description,
        requirements: rfp.requirements && rfp.requirements.length > 0 ? rfp.requirements : [],
        budget: rfp.budget,
        currency: rfp.currency || 'USD',
        deadline: formatDateForInput(rfp.deadline),
        deliveryDate: formatDateForInput(rfp.deliveryDate),
        paymentTerms: rfp.paymentTerms || '',
        warranty: rfp.warranty || '',
        status: rfp.status,
      })
    }
  }, [rfp, reset])

  const onSubmit = async (data: RFPFormData) => {
    try {
      // Convert date strings to ISO format
      const updateData = {
        ...data,
        deadline: data.deadline ? new Date(data.deadline).toISOString() : undefined,
        deliveryDate: data.deliveryDate ? new Date(data.deliveryDate).toISOString() : undefined,
      }
      await updateRFP.mutateAsync({ id: rfpId, data: updateData })
      onSuccess?.()
    } catch (error) {
      // Error handling is done in the mutation
    }
  }

  const addRequirement = () => {
    setValue('requirements', [...requirements, ''])
  }

  const removeRequirement = (index: number) => {
    setValue('requirements', requirements.filter((_, i) => i !== index))
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Title *</label>
        <Input {...register('title')} />
        {errors.title && <p className="text-sm text-destructive mt-1">{errors.title.message}</p>}
      </div>

      <div>
        <label className="text-sm font-medium">Description *</label>
        <Textarea {...register('description')} rows={4} />
        {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Budget</label>
          <Input type="number" step="0.01" {...register('budget', { valueAsNumber: true })} />
          {errors.budget && <p className="text-sm text-destructive mt-1">{errors.budget.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Currency</label>
          <select {...register('currency')} className="w-full h-10 rounded-md border border-input bg-background px-3 py-2">
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="INR">INR</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Deadline</label>
          <Input type="date" {...register('deadline')} />
        </div>
        <div>
          <label className="text-sm font-medium">Delivery Date</label>
          <Input type="date" {...register('deliveryDate')} />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Payment Terms</label>
        <Input {...register('paymentTerms')} placeholder="e.g., Net 30" />
      </div>

      <div>
        <label className="text-sm font-medium">Warranty</label>
        <Input {...register('warranty')} placeholder="e.g., 1 year warranty" />
      </div>

      <div>
        <label className="text-sm font-medium">Requirements</label>
        <div className="space-y-2 mt-1">
          {requirements.map((req, index) => (
            <div key={index} className="flex gap-2">
              <Input
                {...register(`requirements.${index}`)}
                defaultValue={req}
                placeholder="Enter requirement"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => removeRequirement(index)}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addRequirement}>
            Add Requirement
          </Button>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Status</label>
        <select {...register('status')} className="w-full h-10 rounded-md border border-input bg-background px-3 py-2">
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="closed">Closed</option>
          <option value="awarded">Awarded</option>
        </select>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Updating...
            </>
          ) : (
            'Update RFP'
          )}
        </Button>
      </div>
    </form>
  )
}

