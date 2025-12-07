import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useProposals } from '../hooks/useProposals'
import { FileText, DollarSign, TrendingUp } from 'lucide-react'

export default function ProposalList() {
  const { data: proposals, isLoading, error } = useProposals()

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
        <p className="text-destructive">Error loading proposals: {(error as Error).message}</p>
      </div>
    )
  }

  // Group proposals by RFP
  const groupedProposals = proposals?.reduce((acc, proposal) => {
    const rfpId = typeof proposal.rfpId === 'string' ? proposal.rfpId : proposal.rfpId._id
    const rfpTitle = typeof proposal.rfpId === 'string' ? 'Unknown RFP' : proposal.rfpId.title
    
    if (!acc[rfpId]) {
      acc[rfpId] = { rfpTitle, proposals: [] }
    }
    acc[rfpId].proposals.push(proposal)
    return acc
  }, {} as Record<string, { rfpTitle: string; proposals: typeof proposals }>) || {}

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Proposals</h1>
        <p className="text-muted-foreground mt-2">View and manage vendor proposals</p>
      </div>

      {Object.keys(groupedProposals).length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No proposals yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedProposals).map(([rfpId, group]) => (
            <div key={rfpId} className="space-y-3">
              <h2 className="text-xl font-semibold">{group.rfpTitle}</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {group.proposals.map((proposal) => {
                  const vendor = typeof proposal.vendorId === 'string' ? null : proposal.vendorId
                  const extractedData = proposal.extractedData
                  const evaluation = proposal.aiEvaluation

                  return (
                    <Card key={proposal._id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <CardTitle>{vendor?.name || 'Unknown Vendor'}</CardTitle>
                        <CardDescription>{vendor?.email || ''}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {extractedData?.totalPrice && (
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">
                              {extractedData.currency || 'USD'} {extractedData.totalPrice.toLocaleString()}
                            </span>
                          </div>
                        )}

                        {evaluation?.score !== undefined && (
                          <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">Score: {evaluation.score}/100</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            proposal.status === 'received' ? 'bg-gray-100 text-gray-800' :
                            proposal.status === 'parsed' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {proposal.status}
                          </span>
                          <Link to={`/proposals/${proposal._id}`}>
                            <Button variant="outline" size="sm">View</Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

