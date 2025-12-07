import mongoose, { Schema, Model, Document } from 'mongoose';
import { COLLECTIONS } from '../../constants/appMessages';
// Import RFP model to ensure it's registered before Comparison tries to reference it
import '../rfp/rfp.model';

export interface IComparison extends Document {
  rfpId: mongoose.Types.ObjectId;
  comparisonData: {
    summary?: string;
    detailedComparison?: Array<{
      vendor: string;
      vendorId: string;
      priceAnalysis: string;
      valueProposition: string;
      complianceScore: number;
      riskAssessment: string | { level: string; reasoning: string };
      keyStrengths: string[];
      keyWeaknesses: string[];
      recommendation: string;
    }>;
    rankings?: {
      bestValue: string;
      lowestPrice: string;
      bestScore: string;
      mostCompliant: string;
      fastestDelivery?: string;
    };
    overallRecommendation?: {
      recommendedVendor: string;
      reasoning: string;
      alternativeOptions: Array<{
        vendor: string;
        reasoning: string;
      }>;
      keyConsiderations: string[];
    };
    comparisonMatrix?: Record<string, any>;
    nextSteps?: string[];
    metadata?: {
      totalProposals: number;
      parsedProposals: number;
      evaluatedProposals: number;
      comparisonDate: string;
      rfpId: string;
      rfpTitle: string;
    };
    // Legacy fields for backward compatibility
    comparison?: Array<{
      vendor: string;
      [key: string]: any;
    }>;
    bestValue?: string;
    lowestPrice?: string;
    bestScore?: string;
    recommendation?: string;
  };
  proposalIds: mongoose.Types.ObjectId[];
  proposalCount: number;
  calculatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const comparisonSchema = new Schema<IComparison>({
  rfpId: {
    type: Schema.Types.ObjectId,
    ref: 'RFP',
    required: [true, 'RFP ID is required'],
    unique: true // One comparison per RFP
  },
  comparisonData: {
    type: Schema.Types.Mixed,
    required: true
  },
  proposalIds: [{
    type: Schema.Types.ObjectId,
    ref: 'Proposal'
  }],
  proposalCount: {
    type: Number,
    required: true,
    default: 0
  },
  calculatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: COLLECTIONS.COMPARISON
});

// Indexes
comparisonSchema.index({ rfpId: 1 });
comparisonSchema.index({ calculatedAt: -1 });

const Comparison: Model<IComparison> = mongoose.model<IComparison>('Comparison', comparisonSchema);

export default Comparison;

