import mongoose, { Schema, Model, Document } from 'mongoose';
import { COLLECTIONS } from '../../constants/appMessages';
// Import RFP and Vendor models to ensure they're registered before Proposal tries to populate them
import '../rfp/rfp.model';
import '../vendor/vendor.model';

export interface IProposal extends Document {
  rfpId: mongoose.Types.ObjectId;
  vendorId: mongoose.Types.ObjectId;
  emailSubject?: string;
  emailBody?: string;
  rawResponse?: string;
  messageId?: string; // CloudMailin message ID for tracking
  extractedData?: {
    totalPrice?: number;
    currency?: string;
    lineItems?: Array<{
      item: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }>;
    deliveryDate?: Date;
    paymentTerms?: string;
    warranty?: string;
    terms?: string;
    conditions?: string;
    notes?: string;
  };
  aiEvaluation?: {
    score?: number;
    summary?: string;
    strengths?: string[];
    weaknesses?: string[];
    recommendation?: string;
  };
  status: 'received' | 'parsed' | 'evaluated';
  attachments?: Array<{
    filename?: string;
    contentType?: string;
    size?: number;
    url?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const proposalSchema = new Schema<IProposal>({
  rfpId: {
    type: Schema.Types.ObjectId,
    ref: 'RFP', // Use model name, not collection name
    required: [true, 'RFP ID is required']
  },
  vendorId: {
    type: Schema.Types.ObjectId,
    ref: 'Vendor', // Use model name, not collection name
    required: [true, 'Vendor ID is required']
  },
  emailSubject: {
    type: String
  },
  emailBody: {
    type: String
  },
  rawResponse: {
    type: String
  },
  messageId: {
    type: String,
    index: true // Index for faster lookups
  },
  // AI-extracted structured data
  extractedData: {
    totalPrice: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    lineItems: [{
      item: String,
      quantity: Number,
      unitPrice: Number,
      totalPrice: Number
    }],
    deliveryDate: Date,
    paymentTerms: String,
    warranty: String,
    terms: String,
    conditions: String,
    notes: String
  },
  // AI evaluation
  aiEvaluation: {
    score: Number,
    summary: String,
    strengths: [String],
    weaknesses: [String],
    recommendation: String
  },
  status: {
    type: String,
    enum: ['received', 'parsed', 'evaluated'],
    default: 'received'
  },
  attachments: [{
    filename: String,
    contentType: String,
    size: Number,
    url: String
  }]
}, {
  timestamps: true,
  collection: COLLECTIONS.PROPOSAL
});

// Indexes
proposalSchema.index({ rfpId: 1 });
proposalSchema.index({ vendorId: 1 });
proposalSchema.index({ rfpId: 1, vendorId: 1 }, { unique: true });
proposalSchema.index({ status: 1 });

const Proposal: Model<IProposal> = mongoose.model<IProposal>('Proposal', proposalSchema);

export default Proposal;

