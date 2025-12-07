import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useRFPs } from '../hooks/useRFPs'
import { Plus, FileText, Calendar, DollarSign } from 'lucide-react'
import { format } from 'date-fns'

export default function RFPList() {
  const { data: rfps, isLoading, error } = useRFPs()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Error loading RFPs: {(error as Error).message}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">RFPs</h1>
          <p className="text-muted-foreground mt-2">Manage your Requests for Proposals</p>
        </div>
        <Link to="/rfps/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create RFP
          </Button>
        </Link>
      </div>

      {!rfps || rfps.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No RFPs yet</p>
            <Link to="/rfps/create">
              <Button>Create Your First RFP</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rfps.map((rfp) => (
            <Card key={rfp._id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="line-clamp-2">{rfp.title}</CardTitle>
                <CardDescription className="line-clamp-2">{rfp.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {rfp.budget && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      <span>{rfp.currency} {rfp.budget.toLocaleString()}</span>
                    </div>
                  )}
                  {rfp.deadline && (
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{format(new Date(rfp.deadline), 'MMM dd, yyyy')}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    rfp.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                    rfp.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                    rfp.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {rfp.status}
                  </span>
                  <Link to={`/rfps/${rfp._id}`}>
                    <Button variant="outline" size="sm">View</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

