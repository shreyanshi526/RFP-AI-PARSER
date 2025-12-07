import { useParams, Link, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useProposal, useParseProposal, useEvaluateProposal, useDeleteProposal } from '../hooks/useProposals'
import { ArrowLeft, Sparkles, TrendingUp, Trash2, DollarSign } from 'lucide-react'
import { format } from 'date-fns'

export default function ProposalDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: proposal, isLoading, error } = useProposal(id)
  const parseProposal = useParseProposal()
  const evaluateProposal = useEvaluateProposal()
  const deleteProposal = useDeleteProposal()

  const handleParse = async () => {
    if (id) {
      await parseProposal.mutateAsync(id)
    }
  }

  const handleEvaluate = async () => {
    if (id) {
      await evaluateProposal.mutateAsync(id)
    }
  }

  const handleDelete = async () => {
    if (id && confirm('Are you sure you want to delete this proposal?')) {
      await deleteProposal.mutateAsync(id)
      navigate('/proposals')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !proposal) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Error loading proposal: {(error as Error)?.message || 'Proposal not found'}</p>
        <Link to="/proposals">
          <Button variant="outline" className="mt-4">Back to Proposals</Button>
        </Link>
      </div>
    )
  }

  const vendor = typeof proposal.vendorId === 'string' ? null : proposal.vendorId
  const rfp = typeof proposal.rfpId === 'string' ? null : proposal.rfpId
  const extractedData = proposal.extractedData
  const evaluation = proposal.aiEvaluation

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/proposals">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="flex gap-2">
          {proposal.status === 'received' && (
            <Button onClick={handleParse} disabled={parseProposal.isPending}>
              <Sparkles className="h-4 w-4 mr-2" />
              Parse with AI
            </Button>
          )}
          {proposal.status === 'parsed' && !evaluation && (
            <Button onClick={handleEvaluate} disabled={evaluateProposal.isPending}>
              <TrendingUp className="h-4 w-4 mr-2" />
              Evaluate with AI
            </Button>
          )}
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Proposal Details</CardTitle>
          <CardDescription>
            Vendor: {vendor?.name || 'Unknown'} | RFP: {rfp?.title || 'Unknown'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Status</h3>
            <span className={`px-3 py-1 rounded text-sm font-medium ${
              proposal.status === 'received' ? 'bg-gray-100 text-gray-800' :
              proposal.status === 'parsed' ? 'bg-blue-100 text-blue-800' :
              'bg-green-100 text-green-800'
            }`}>
              {proposal.status}
            </span>
          </div>

          {extractedData && (
            <div className="space-y-4">
              <h3 className="font-semibold">Extracted Data</h3>
              {extractedData.totalPrice && (
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Price</p>
                    <p className="font-semibold">
                      {extractedData.currency || 'USD'} {extractedData.totalPrice.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {extractedData.lineItems && extractedData.lineItems.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Line Items</h4>
                  <div className="space-y-2">
                    {extractedData.lineItems.map((item, idx) => (
                      <div key={idx} className="p-2 bg-muted rounded">
                        <p className="font-medium">{item.item}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity} × {item.unitPrice} = {item.totalPrice}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {extractedData.deliveryDate && (
                <div>
                  <p className="text-sm text-muted-foreground">Delivery Date</p>
                  <p className="font-semibold">{format(new Date(extractedData.deliveryDate), 'MMM dd, yyyy')}</p>
                </div>
              )}

              {extractedData.paymentTerms && (
                <div>
                  <p className="text-sm text-muted-foreground">Payment Terms</p>
                  <p className="font-semibold">{extractedData.paymentTerms}</p>
                </div>
              )}
            </div>
          )}

          {evaluation && (
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold">AI Evaluation</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">Score</p>
                  <p className="text-2xl font-bold">{evaluation.score}/100</p>
                </div>
                {evaluation.summary && (
                  <div>
                    <p className="text-sm text-muted-foreground">Summary</p>
                    <p>{evaluation.summary}</p>
                  </div>
                )}
                {evaluation.strengths && evaluation.strengths.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Strengths</p>
                    <ul className="list-disc list-inside">
                      {evaluation.strengths.map((strength, idx) => (
                        <li key={idx}>{strength}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {evaluation.weaknesses && evaluation.weaknesses.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Weaknesses</p>
                    <ul className="list-disc list-inside">
                      {evaluation.weaknesses.map((weakness, idx) => (
                        <li key={idx}>{weakness}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {evaluation.recommendation && (
                  <div>
                    <p className="text-sm text-muted-foreground">Recommendation</p>
                    <p className="font-medium">{evaluation.recommendation}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Webhook/Email Details */}
          <div className="pt-4 border-t">
            <h3 className="font-semibold mb-3">Webhook/Email Details</h3>
            <div className="space-y-2 text-sm">
              {proposal.emailSubject && (
                <div>
                  <p className="text-muted-foreground">Email Subject</p>
                  <p className="font-medium">{proposal.emailSubject}</p>
                </div>
              )}
              {proposal.messageId && (
                <div>
                  <p className="text-muted-foreground">Message ID</p>
                  <p className="font-mono text-xs">{proposal.messageId}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Received At</p>
                <p className="font-medium">{format(new Date(proposal.createdAt), 'MMM dd, yyyy HH:mm:ss')}</p>
              </div>
              {proposal.attachments && proposal.attachments.length > 0 && (
                <div>
                  <p className="text-muted-foreground">Attachments</p>
                  <ul className="list-disc list-inside">
                    {proposal.attachments.map((att, idx) => (
                      <li key={idx}>{att.filename} ({att.size} bytes)</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {proposal.emailBody && (
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-2">Original Email Body</h3>
              <div className="p-4 bg-muted rounded whitespace-pre-wrap text-sm max-h-96 overflow-y-auto">
                {proposal.emailBody}
              </div>
            </div>
          )}

          {proposal.rawResponse && proposal.rawResponse !== proposal.emailBody && (
            <div className="pt-4 border-t">
              <h3 className="font-semibold mb-2">Raw Email Response</h3>
              <div className="p-4 bg-muted rounded whitespace-pre-wrap text-sm max-h-96 overflow-y-auto">
                {proposal.rawResponse}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

