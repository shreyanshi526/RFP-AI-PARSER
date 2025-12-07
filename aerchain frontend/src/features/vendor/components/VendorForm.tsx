import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useCreateVendor, useUpdateVendor, useVendor } from '../hooks/useVendors'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useEffect } from 'react'

const vendorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  status: z.enum(['active', 'inactive']).default('active'),
  notes: z.string().optional(),
})

type VendorFormData = z.infer<typeof vendorSchema>

interface VendorFormProps {
  vendorId?: string | null
  onSuccess?: () => void
}

export default function VendorForm({ vendorId, onSuccess }: VendorFormProps) {
  const { data: vendor } = useVendor(vendorId || undefined)
  const createVendor = useCreateVendor()
  const updateVendor = useUpdateVendor()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      status: 'active',
    },
  })

  useEffect(() => {
    if (vendor) {
      reset({
        name: vendor.name,
        email: vendor.email,
        contactPerson: vendor.contactPerson || '',
        phone: vendor.phone || '',
        address: vendor.address || {},
        website: vendor.website || '',
        status: vendor.status,
        notes: vendor.notes || '',
      })
    }
  }, [vendor, reset])

  const onSubmit = async (data: VendorFormData) => {
    try {
      if (vendorId) {
        await updateVendor.mutateAsync({ id: vendorId, data })
      } else {
        await createVendor.mutateAsync(data as any)
      }
      onSuccess?.()
    } catch (error) {
      // Error handling is done in the mutation
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Name *</label>
          <Input {...register('name')} />
          {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Email *</label>
          <Input type="email" {...register('email')} />
          {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Contact Person</label>
          <Input {...register('contactPerson')} />
        </div>
        <div>
          <label className="text-sm font-medium">Phone</label>
          <Input {...register('phone')} />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Website</label>
        <Input {...register('website')} placeholder="https://example.com" />
        {errors.website && <p className="text-sm text-destructive mt-1">{errors.website.message}</p>}
      </div>

      <div>
        <label className="text-sm font-medium">Address</label>
        <div className="grid grid-cols-2 gap-2 mt-1">
          <Input {...register('address.street')} placeholder="Street" />
          <Input {...register('address.city')} placeholder="City" />
          <Input {...register('address.state')} placeholder="State" />
          <Input {...register('address.zipCode')} placeholder="Zip Code" />
          <Input {...register('address.country')} placeholder="Country" className="col-span-2" />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Status</label>
        <select {...register('status')} className="w-full h-10 rounded-md border border-input bg-background px-3 py-2">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Notes</label>
        <Textarea {...register('notes')} rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Saving...
            </>
          ) : (
            vendorId ? 'Update Vendor' : 'Create Vendor'
          )}
        </Button>
      </div>
    </form>
  )
}

