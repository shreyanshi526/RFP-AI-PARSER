import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useRFPs } from '@/features/rfp/hooks/useRFPs'
import { useVendors } from '@/features/vendor/hooks/useVendors'
import { useProposals } from '@/features/proposal/hooks/useProposals'
import { FileText, Users, ClipboardList, Plus, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const { data: rfps, isLoading: rfpsLoading } = useRFPs()
  const { data: vendors, isLoading: vendorsLoading } = useVendors()
  const { data: proposals, isLoading: proposalsLoading } = useProposals()

  const isLoading = rfpsLoading || vendorsLoading || proposalsLoading

  const stats = {
    totalRFPs: rfps?.length || 0,
    totalVendors: vendors?.length || 0,
    totalProposals: proposals?.length || 0,
    activeRFPs: rfps?.filter((r) => r.status === 'sent' || r.status === 'draft').length || 0,
    evaluatedProposals: proposals?.filter((p) => p.status === 'evaluated').length || 0,
  }

  const recentRFPs = rfps?.slice(0, 5) || []
  const recentProposals = proposals?.slice(0, 5) || []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of your RFP management system</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total RFPs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRFPs}</div>
            <p className="text-xs text-muted-foreground">{stats.activeRFPs} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vendors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVendors}</div>
            <p className="text-xs text-muted-foreground">Registered vendors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Proposals</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProposals}</div>
            <p className="text-xs text-muted-foreground">{stats.evaluatedProposals} evaluated</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
            <Plus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Link to="/rfps/create">
              <Button className="w-full" size="sm">Create RFP</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Recent RFPs</CardTitle>
            <CardDescription>Your latest Requests for Proposals</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {recentRFPs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No RFPs yet</p>
            ) : (
              <div className="space-y-3 flex-1">
                {recentRFPs.map((rfp) => (
                  <Link key={rfp._id} to={`/rfps/${rfp._id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{rfp.title}</p>
                        <p className="text-sm text-muted-foreground">{rfp.status}</p>
                      </div>
                      {rfp.budget && (
                        <div className="text-right ml-4 flex-shrink-0">
                          <p className="font-semibold">{rfp.currency} {rfp.budget.toLocaleString()}</p>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <Link to="/rfps" className="mt-4">
              <Button variant="outline" className="w-full">View All RFPs</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Recent Proposals</CardTitle>
            <CardDescription>Latest vendor proposals</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {recentProposals.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No proposals yet</p>
            ) : (
              <div className="space-y-3 flex-1">
                {recentProposals.map((proposal) => {
                  const vendor = typeof proposal.vendorId === 'string' ? null : proposal.vendorId
                  const evaluation = proposal.aiEvaluation

                  return (
                    <Link key={proposal._id} to={`/proposals/${proposal._id}`}>
                      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{vendor?.name || 'Unknown Vendor'}</p>
                          <p className="text-sm text-muted-foreground">{proposal.status}</p>
                        </div>
                        {evaluation?.score !== undefined && (
                          <div className="text-right ml-4 flex-shrink-0">
                            <p className="font-semibold flex items-center gap-1">
                              <TrendingUp className="h-4 w-4" />
                              {evaluation.score}/100
                            </p>
                          </div>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
            <Link to="/proposals" className="mt-4">
              <Button variant="outline" className="w-full">View All Proposals</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

