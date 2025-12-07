import mongoose, { Schema, Model, Document } from 'mongoose';
import { COLLECTIONS } from '../../constants/appMessages';
import '../vendor/vendor.model';

export interface IRFP extends Document {
  title: string;
  description: string;
  naturalLanguageInput: string;
  requirements: string[];
  budget?: number;
  currency: string;
  deadline?: Date;
  deliveryDate?: Date;
  paymentTerms?: string;
  warranty?: string;
  status: 'draft' | 'sent' | 'closed' | 'awarded';
  sentVendors: mongoose.Types.ObjectId[];
  lastSentAt?: Date;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const rfpSchema = new Schema<IRFP>({
  title: {
    type: String,
    required: [true, 'RFP title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'RFP description is required']
  },
  naturalLanguageInput: {
    type: String,
    required: [true, 'Natural language input is required']
  },
  requirements: [{
    type: String
  }],
  budget: {
    type: Number,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  deadline: {
    type: Date
  },
  deliveryDate: {
    type: Date
  },
  paymentTerms: {
    type: String
  },
  warranty: {
    type: String
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'closed', 'awarded'],
    default: 'draft'
  },
  sentVendors: [{
    type: Schema.Types.ObjectId,
    ref: 'Vendor'
  }],
  lastSentAt: {
    type: Date
  },
  createdBy: {
    type: String,
    default: 'system'
  }
}, {
  timestamps: true,
  collection: COLLECTIONS.RFP
});

rfpSchema.index({ title: 1 });
rfpSchema.index({ status: 1 });
rfpSchema.index({ createdAt: -1 });

const RFP: Model<IRFP> = mongoose.model<IRFP>('RFP', rfpSchema);

export default RFP;

