import { useState } from 'react'
import { useVendors } from '../hooks/useVendors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Search, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VendorSelectProps {
  onSelect: (vendorIds: string[]) => void
  selectedIds?: string[]
}

export default function VendorSelect({ onSelect, selectedIds = [] }: VendorSelectProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selected, setSelected] = useState<string[]>(selectedIds)
  const { data: vendors, isLoading } = useVendors()

  const filteredVendors = vendors?.filter((vendor) =>
    vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vendor.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const toggleSelection = (vendorId: string) => {
    setSelected((prev) =>
      prev.includes(vendorId)
        ? prev.filter((id) => id !== vendorId)
        : [...prev, vendorId]
    )
  }

  const handleSubmit = () => {
    onSelect(selected)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search vendors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="max-h-64 overflow-y-auto space-y-2">
        {filteredVendors.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No vendors found</p>
        ) : (
          filteredVendors.map((vendor) => (
            <div
              key={vendor._id}
              onClick={() => toggleSelection(vendor._id)}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-accent transition-colors',
                selected.includes(vendor._id) && 'bg-primary/10 border-primary'
              )}
            >
              <div>
                <p className="font-medium">{vendor.name}</p>
                <p className="text-sm text-muted-foreground">{vendor.email}</p>
              </div>
              {selected.includes(vendor._id) && (
                <Check className="h-5 w-5 text-primary" />
              )}
            </div>
          ))
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={() => onSelect([])}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={selected.length === 0}>
          Send to {selected.length} {selected.length === 1 ? 'Vendor' : 'Vendors'}
        </Button>
      </div>
    </div>
  )
}

