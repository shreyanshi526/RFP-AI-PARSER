import { useParams, Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { useProposalComparison } from '../hooks/useProposals'
import { ArrowLeft, TrendingUp, Award, DollarSign, CheckCircle2, AlertCircle, Clock, Target } from 'lucide-react'
import { Proposal } from '@/types/api.types'

export default function ComparisonView() {
  const { rfpId } = useParams<{ rfpId: string }>()
  const { data: comparison, isLoading, error } = useProposalComparison(rfpId)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !comparison) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">
          Error loading comparison: {(error as Error)?.message || 'No comparison data available'}
        </p>
        <Link to="/proposals">
          <Button variant="outline" className="mt-4">Back to Proposals</Button>
        </Link>
      </div>
    )
  }

  const { proposals, comparison: comparisonData } = comparison

  return (
    <div className="max-w-7xl mx-auto space-y-6 p-6">
      <div className="flex items-center justify-between">
        <Link to="/proposals">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold">Proposal Comparison</h1>
        <p className="text-muted-foreground mt-2">
          AI-powered comparison and recommendations
          {comparisonData.metadata && (
            <span className="ml-2 text-sm">
              ({comparisonData.metadata.totalProposals} proposals, {comparisonData.metadata.evaluatedProposals} evaluated)
            </span>
          )}
        </p>
      </div>

      {/* Overall Recommendation */}
      {comparisonData.overallRecommendation && (
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-green-600" />
              Recommended Vendor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge variant="default" className="bg-green-600 text-white text-lg px-4 py-1">
                {comparisonData.overallRecommendation.recommendedVendor}
              </Badge>
            </div>
            <p className="text-sm leading-relaxed">{comparisonData.overallRecommendation.reasoning}</p>
            
            {comparisonData.overallRecommendation.keyConsiderations && comparisonData.overallRecommendation.keyConsiderations.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Key Considerations:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {comparisonData.overallRecommendation.keyConsiderations.map((consideration, idx) => (
                    <li key={idx}>{consideration}</li>
                  ))}
                </ul>
              </div>
            )}

            {comparisonData.overallRecommendation.alternativeOptions && comparisonData.overallRecommendation.alternativeOptions.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-semibold mb-2">Alternative Options:</h4>
                <div className="space-y-2">
                  {comparisonData.overallRecommendation.alternativeOptions.map((option, idx) => (
                    <div key={idx} className="text-sm">
                      <span className="font-medium">{option.vendor}:</span> {option.reasoning}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Rankings */}
      {comparisonData.rankings && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {comparisonData.rankings.bestValue && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <Award className="h-5 w-5 text-green-600 mb-2" />
                  <p className="text-sm text-muted-foreground">Best Value</p>
                  <p className="font-semibold">{comparisonData.rankings.bestValue}</p>
                </div>
              )}
              {comparisonData.rankings.lowestPrice && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <DollarSign className="h-5 w-5 text-blue-600 mb-2" />
                  <p className="text-sm text-muted-foreground">Lowest Price</p>
                  <p className="font-semibold">{comparisonData.rankings.lowestPrice}</p>
                </div>
              )}
              {comparisonData.rankings.bestScore && (
                <div className="p-4 bg-purple-50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-purple-600 mb-2" />
                  <p className="text-sm text-muted-foreground">Best Score</p>
                  <p className="font-semibold">{comparisonData.rankings.bestScore}</p>
                </div>
              )}
              {comparisonData.rankings.mostCompliant && (
                <div className="p-4 bg-orange-50 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-orange-600 mb-2" />
                  <p className="text-sm text-muted-foreground">Most Compliant</p>
                  <p className="font-semibold">{comparisonData.rankings.mostCompliant}</p>
                </div>
              )}
              {comparisonData.rankings.fastestDelivery && (
                <div className="p-4 bg-cyan-50 rounded-lg">
                  <Clock className="h-5 w-5 text-cyan-600 mb-2" />
                  <p className="text-sm text-muted-foreground">Fastest Delivery</p>
                  <p className="font-semibold">{comparisonData.rankings.fastestDelivery}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary */}
      {comparisonData.summary && (
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{comparisonData.summary}</p>
          </CardContent>
        </Card>
      )}

      {/* Detailed Comparison */}
      {comparisonData.detailedComparison && comparisonData.detailedComparison.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Detailed Vendor Analysis</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {comparisonData.detailedComparison.map((detail, idx) => {
              const proposal = proposals.find(p => 
                (typeof p.vendorId === 'object' && p.vendorId?._id?.toString() === detail.vendorId) ||
                (typeof p.vendorId === 'string' && p.vendorId === detail.vendorId)
              )
              const vendor = typeof proposal?.vendorId === 'object' ? proposal.vendorId : null
              const extractedData = proposal?.extractedData
              const evaluation = proposal?.aiEvaluation

              return (
                <Card key={idx} className="relative">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{detail.vendor}</CardTitle>
                      {detail.complianceScore !== undefined && (
                        <Badge variant={detail.complianceScore >= 80 ? "default" : detail.complianceScore >= 60 ? "secondary" : "destructive"}>
                          {detail.complianceScore}/100
                        </Badge>
                      )}
                    </div>
                    <CardDescription>{vendor?.email || ''}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {extractedData?.totalPrice && (
                      <div>
                        <p className="text-sm text-muted-foreground">Total Price</p>
                        <p className="text-xl font-bold">
                          {extractedData.currency || 'USD'} {extractedData.totalPrice.toLocaleString()}
                        </p>
                      </div>
                    )}

                    {detail.priceAnalysis && (
                      <div>
                        <p className="text-sm text-muted-foreground">Price Analysis</p>
                        <p className="text-sm">{detail.priceAnalysis}</p>
                      </div>
                    )}

                    {detail.valueProposition && (
                      <div>
                        <p className="text-sm text-muted-foreground">Value Proposition</p>
                        <p className="text-sm">{detail.valueProposition}</p>
                      </div>
                    )}

                    {detail.riskAssessment && (
                      <div>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          Risk Assessment
                          {(() => {
                            const riskLevel = typeof detail.riskAssessment === 'string' 
                              ? detail.riskAssessment.toLowerCase()
                              : detail.riskAssessment.level?.toLowerCase() || '';
                            if (riskLevel.includes('low')) {
                              return <CheckCircle2 className="h-4 w-4 text-green-600" />;
                            }
                            if (riskLevel.includes('medium')) {
                              return <AlertCircle className="h-4 w-4 text-yellow-600" />;
                            }
                            if (riskLevel.includes('high')) {
                              return <AlertCircle className="h-4 w-4 text-red-600" />;
                            }
                            return null;
                          })()}
                        </p>
                        {typeof detail.riskAssessment === 'string' ? (
                          <p className="text-sm">{detail.riskAssessment}</p>
                        ) : (
                          <div className="text-sm">
                            <p className="font-medium">Level: {detail.riskAssessment.level || 'Not specified'}</p>
                            {detail.riskAssessment.reasoning && (
                              <p className="mt-1 text-muted-foreground">{detail.riskAssessment.reasoning}</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {detail.keyStrengths && detail.keyStrengths.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold mb-2 text-green-700">Strengths</p>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {detail.keyStrengths.map((strength, sIdx) => (
                            <li key={sIdx}>{strength}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {detail.keyWeaknesses && detail.keyWeaknesses.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold mb-2 text-red-700">Weaknesses</p>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          {detail.keyWeaknesses.map((weakness, wIdx) => (
                            <li key={wIdx}>{weakness}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {detail.recommendation && (
                      <div className="pt-2 border-t">
                        <p className="text-sm font-semibold mb-1">AI Recommendation</p>
                        <p className="text-sm">{detail.recommendation}</p>
                      </div>
                    )}

                    {evaluation && evaluation.score !== undefined && evaluation.score !== null && (
                      <div className="pt-2 border-t">
                        <p className="text-sm text-muted-foreground">AI Evaluation Score</p>
                        <p className="text-2xl font-bold">{evaluation.score}/100</p>
                        {evaluation.summary && (
                          <p className="text-sm mt-2">{evaluation.summary}</p>
                        )}
                      </div>
                    )}

                    {proposal && (
                      <Link to={`/proposals/${proposal._id}`}>
                        <Button variant="outline" className="w-full mt-4">View Full Proposal</Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Next Steps */}
      {comparisonData.nextSteps && comparisonData.nextSteps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommended Next Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2">
              {comparisonData.nextSteps.map((step, idx) => (
                <li key={idx} className="text-sm">{step}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Legacy Support - Show basic proposals if detailed comparison not available */}
      {(!comparisonData.detailedComparison || comparisonData.detailedComparison.length === 0) && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Proposals</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {proposals.map((proposal: Proposal) => {
              const vendor = typeof proposal.vendorId === 'string' ? null : proposal.vendorId
              const extractedData = proposal.extractedData
              const evaluation = proposal.aiEvaluation

              return (
                <Card key={proposal._id}>
                  <CardHeader>
                    <CardTitle>{vendor?.name || 'Unknown Vendor'}</CardTitle>
                    <CardDescription>{vendor?.email || ''}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {extractedData?.totalPrice && (
                      <div>
                        <p className="text-sm text-muted-foreground">Total Price</p>
                        <p className="text-xl font-bold">
                          {extractedData.currency || 'USD'} {extractedData.totalPrice.toLocaleString()}
                        </p>
                      </div>
                    )}

                    {evaluation && evaluation.score !== undefined && evaluation.score !== null && (
                      <div>
                        <p className="text-sm text-muted-foreground">AI Score</p>
                        <p className="text-2xl font-bold">{evaluation.score}/100</p>
                        {evaluation.summary && (
                          <p className="text-sm mt-2">{evaluation.summary}</p>
                        )}
                      </div>
                    )}

                    <Link to={`/proposals/${proposal._id}`}>
                      <Button variant="outline" className="w-full">View Details</Button>
                    </Link>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
