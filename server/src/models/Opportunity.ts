import mongoose, { Schema, Document } from 'mongoose';

export type OpportunityStatus = 'NEW' | 'QUALIFYING' | 'QUALIFIED' | 'QUOTATION_REQUESTED' | 'QUOTE_DRAFTED' | 'QUOTE_SENT' | 'NEGOTIATION' | 'WON' | 'LOST';

export interface IOpportunity extends Document {
  title: string;
  description: string;
  customer: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId | null;
  lead: mongoose.Types.ObjectId | null;
  status: OpportunityStatus;
  value: number;
  currency: string;
  probability: number;
  expectedCloseDate: Date | null;
  assignedTo: mongoose.Types.ObjectId | null;
  products: string[];
  services: string[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const OpportunitySchema = new Schema<IOpportunity>({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  lead: { type: Schema.Types.ObjectId, ref: 'Lead', default: null },
  status: { type: String, enum: ['NEW', 'QUALIFYING', 'QUALIFIED', 'QUOTATION_REQUESTED', 'QUOTE_DRAFTED', 'QUOTE_SENT', 'NEGOTIATION', 'WON', 'LOST'], default: 'NEW' },
  value: { type: Number, default: 0 },
  currency: { type: String, default: 'CAD' },
  probability: { type: Number, default: 0, min: 0, max: 100 },
  expectedCloseDate: { type: Date, default: null },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  products: [{ type: String }],
  services: [{ type: String }],
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model<IOpportunity>('Opportunity', OpportunitySchema);
