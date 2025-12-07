export interface ApiResponse<T = any> {
  status: 'success' | 'error'
  message: string
  timestamp: string
  data?: T
  errors?: any
}

export interface RFP {
  _id: string
  title: string
  description: string
  naturalLanguageInput: string
  requirements: string[]
  budget?: number
  currency: string
  deadline?: string
  deliveryDate?: string
  paymentTerms?: string
  warranty?: string
  status: 'draft' | 'sent' | 'closed' | 'awarded'
  sentVendors: string[]
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface Vendor {
  _id: string
  name: string
  email: string
  contactPerson?: string
  phone?: string
  address?: {
    street?: string
    city?: string
    state?: string
    zipCode?: string
    country?: string
  }
  website?: string
  status: 'active' | 'inactive'
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Proposal {
  _id: string
  rfpId: string | RFP
  vendorId: string | Vendor
  emailSubject?: string
  emailBody?: string
  rawResponse?: string
  messageId?: string
  extractedData?: {
    totalPrice?: number
    currency?: string
    lineItems?: Array<{
      item: string
      quantity: number
      unitPrice: number
      totalPrice: number
    }>
    deliveryDate?: string
    paymentTerms?: string
    warranty?: string
    terms?: string
    conditions?: string
    notes?: string
  }
  aiEvaluation?: {
    score?: number
    summary?: string
    strengths?: string[]
    weaknesses?: string[]
    recommendation?: string
  }
  status: 'received' | 'parsed' | 'evaluated'
  attachments?: Array<{
    filename?: string
    contentType?: string
    size?: number
    url?: string
  }>
  createdAt: string
  updatedAt: string
}

export interface ProposalComparison {
  proposals: Proposal[]
  comparison: {
    summary?: string
    detailedComparison?: Array<{
      vendor: string
      vendorId: string
      priceAnalysis: string
      valueProposition: string
      complianceScore: number
      riskAssessment: string | { level: string; reasoning: string }
      keyStrengths: string[]
      keyWeaknesses: string[]
      recommendation: string
    }>
    rankings?: {
      bestValue: string
      lowestPrice: string
      bestScore: string
      mostCompliant: string
      fastestDelivery?: string
    }
    overallRecommendation?: {
      recommendedVendor: string
      reasoning: string
      alternativeOptions: Array<{
        vendor: string
        reasoning: string
      }>
      keyConsiderations: string[]
    }
    comparisonMatrix?: Record<string, any>
    nextSteps?: string[]
    metadata?: {
      totalProposals: number
      parsedProposals: number
      evaluatedProposals: number
      comparisonDate: string
      rfpId: string
      rfpTitle: string
    }
    // Legacy fields for backward compatibility
    comparison?: Array<{
      vendor: string
      [key: string]: any
    }>
    bestValue?: string
    lowestPrice?: string
    bestScore?: string
    recommendation?: string
  }
}

