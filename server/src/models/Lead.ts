import mongoose, { Schema, Document } from 'mongoose';

export type LeadStatus = 'NEW' | 'QUALIFYING' | 'QUALIFIED' | 'QUOTATION_REQUESTED' | 'QUOTE_DRAFTED' | 'QUOTE_SENT' | 'NEGOTIATION' | 'WON' | 'LOST';

export interface ILead extends Document {
  title: string;
  description: string;
  customer: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId | null;
  email: mongoose.Types.ObjectId | null;
  source: 'email' | 'phone' | 'website' | 'referral' | 'tender' | 'other';
  status: LeadStatus;
  value: number;
  currency: string;
  probability: number;
  expectedCloseDate: Date | null;
  assignedTo: mongoose.Types.ObjectId | null;
  tags: string[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  email: { type: Schema.Types.ObjectId, ref: 'Email', default: null },
  source: { type: String, enum: ['email', 'phone', 'website', 'referral', 'tender', 'other'], default: 'email' },
  status: { type: String, enum: ['NEW', 'QUALIFYING', 'QUALIFIED', 'QUOTATION_REQUESTED', 'QUOTE_DRAFTED', 'QUOTE_SENT', 'NEGOTIATION', 'WON', 'LOST'], default: 'NEW' },
  value: { type: Number, default: 0 },
  currency: { type: String, default: 'CAD' },
  probability: { type: Number, default: 0, min: 0, max: 100 },
  expectedCloseDate: { type: Date, default: null },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  tags: [{ type: String }],
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model<ILead>('Lead', LeadSchema);
