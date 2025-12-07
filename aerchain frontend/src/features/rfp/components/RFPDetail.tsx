import { useParams, Link, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useRFP, useDeleteRFP } from '../hooks/useRFPs'
import { ArrowLeft, Edit, Trash2, Send, Calendar, DollarSign, TrendingUp, FileText } from 'lucide-react'
import { format } from 'date-fns'
import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import VendorSelect from '@/features/vendor/components/VendorSelect'
import { useSendRFPToVendors } from '../hooks/useRFPs'
import RFPForm from './RFPForm'
import { useProposalsByRFP } from '@/features/proposal/hooks/useProposals'

export default function RFPDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: rfp, isLoading, error } = useRFP(id)
  const { data: proposals = [], isLoading: proposalsLoading } = useProposalsByRFP(id)
  const deleteRFP = useDeleteRFP()
  const sendRFP = useSendRFPToVendors()
  const [showSendDialog, setShowSendDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)

  const handleDelete = async () => {
    if (id) {
      await deleteRFP.mutateAsync(id)
      navigate('/rfps')
    }
  }

  const handleSendToVendors = async (vendorIds: string[]) => {
    if (id) {
      await sendRFP.mutateAsync({ id, vendorIds })
      setShowSendDialog(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !rfp) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Error loading RFP: {(error as Error)?.message || 'RFP not found'}</p>
        <Link to="/rfps">
          <Button variant="outline" className="mt-4">Back to RFPs</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/rfps">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowSendDialog(true)}>
            <Send className="h-4 w-4 mr-2" />
            Send to Vendors
          </Button>
          <Button variant="outline" onClick={() => setShowEditDialog(true)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{rfp.title}</CardTitle>
              <CardDescription className="mt-2">{rfp.description}</CardDescription>
            </div>
            <span className={`px-3 py-1 rounded text-sm font-medium ${
              rfp.status === 'draft' ? 'bg-gray-100 text-gray-800' :
              rfp.status === 'sent' ? 'bg-blue-100 text-blue-800' :
              rfp.status === 'closed' ? 'bg-gray-100 text-gray-800' :
              'bg-green-100 text-green-800'
            }`}>
              {rfp.status}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {rfp.budget && (
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="font-semibold">{rfp.currency} {rfp.budget.toLocaleString()}</p>
                </div>
              </div>
            )}
            {rfp.deadline && (
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Deadline</p>
                  <p className="font-semibold">{format(new Date(rfp.deadline), 'MMM dd, yyyy')}</p>
                </div>
              </div>
            )}
          </div>

          {rfp.requirements && rfp.requirements.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Requirements</h3>
              <ul className="list-disc list-inside space-y-1">
                {rfp.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {rfp.paymentTerms && (
            <div>
              <h3 className="font-semibold mb-1">Payment Terms</h3>
              <p className="text-muted-foreground">{rfp.paymentTerms}</p>
            </div>
          )}

          {rfp.warranty && (
            <div>
              <h3 className="font-semibold mb-1">Warranty</h3>
              <p className="text-muted-foreground">{rfp.warranty}</p>
            </div>
          )}

          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Created: {format(new Date(rfp.createdAt), 'MMM dd, yyyy HH:mm')}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Proposals Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Proposals ({proposals.length})
              </CardTitle>
              <CardDescription>
                Vendor proposals received for this RFP
              </CardDescription>
            </div>
            {proposals.length > 0 && (
              <Link to={`/rfps/${id}/compare`}>
                <Button variant="default">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Compare Proposals
                </Button>
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {proposalsLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner />
            </div>
          ) : proposals.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No proposals received yet.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Send this RFP to vendors to receive proposals.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {proposals.map((proposal) => {
                const vendor = typeof proposal.vendorId === 'object' ? proposal.vendorId : null
                const extractedData = proposal.extractedData
                const evaluation = proposal.aiEvaluation

                return (
                  <Card key={proposal._id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">
                              {vendor?.name || 'Unknown Vendor'}
                            </h3>
                            {evaluation?.score && (
                              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-sm font-medium">
                                Score: {evaluation.score}/100
                              </span>
                            )}
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              proposal.status === 'received' ? 'bg-gray-100 text-gray-800' :
                              proposal.status === 'parsed' ? 'bg-blue-100 text-blue-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {proposal.status}
                            </span>
                          </div>
                          {vendor?.email && (
                            <p className="text-sm text-muted-foreground mb-3">{vendor.email}</p>
                          )}
                          <div className="grid grid-cols-2 gap-4 mt-4">
                            {extractedData?.totalPrice && (
                              <div>
                                <p className="text-sm text-muted-foreground">Total Price</p>
                                <p className="font-semibold">
                                  {extractedData.currency || 'USD'} {extractedData.totalPrice.toLocaleString()}
                                </p>
                              </div>
                            )}
                            {extractedData?.deliveryDate && (
                              <div>
                                <p className="text-sm text-muted-foreground">Delivery Date</p>
                                <p className="font-semibold">
                                  {format(new Date(extractedData.deliveryDate), 'MMM dd, yyyy')}
                                </p>
                              </div>
                            )}
                          </div>
                          {evaluation?.summary && (
                            <div className="mt-3">
                              <p className="text-sm text-muted-foreground">AI Summary</p>
                              <p className="text-sm mt-1">{evaluation.summary}</p>
                            </div>
                          )}
                        </div>
                        <Link to={`/proposals/${proposal._id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send RFP to Vendors</DialogTitle>
            <DialogDescription>
              Select vendors to send this RFP to
            </DialogDescription>
          </DialogHeader>
          <VendorSelect onSelect={handleSendToVendors} />
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit RFP</DialogTitle>
            <DialogDescription>
              Update the RFP details below
            </DialogDescription>
          </DialogHeader>
          {id && (
            <RFPForm
              rfpId={id}
              onSuccess={() => {
                setShowEditDialog(false)
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete RFP</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this RFP? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

