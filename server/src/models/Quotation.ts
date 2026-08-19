import mongoose, { Schema, Document } from 'mongoose';

export type QuotationStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'MODIFICATION_REQUIRED' | 'SENT' | 'EXPIRED' | 'ACCEPTED' | 'DECLINED';

export interface IQuotationItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  notes: string;
}

export interface IQuotation extends Document {
  quoteNumber: string;
  title: string;
  customer: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId | null;
  opportunity: mongoose.Types.ObjectId | null;
  lead: mongoose.Types.ObjectId | null;
  email: mongoose.Types.ObjectId | null;
  status: QuotationStatus;
  items: IQuotationItem[];
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
  currency: string;
  validUntil: Date | null;
  notes: string;
  terms: string;
  deliveryTerms: string;
  paymentTerms: string;
  warrantyTerms: string;
  createdBy: mongoose.Types.ObjectId | null;
  approvedBy: mongoose.Types.ObjectId | null;
  approvedAt: Date | null;
  rejectionReason: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuotationItemSchema = new Schema<IQuotationItem>({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  unitPrice: { type: Number, required: true, default: 0 },
  total: { type: Number, required: true, default: 0 },
  notes: { type: String, default: '' },
}, { _id: false });

const QuotationSchema = new Schema<IQuotation>({
  quoteNumber: { type: String, unique: true },
  title: { type: String, required: true, trim: true },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  opportunity: { type: Schema.Types.ObjectId, ref: 'Opportunity', default: null },
  lead: { type: Schema.Types.ObjectId, ref: 'Lead', default: null },
  email: { type: Schema.Types.ObjectId, ref: 'Email', default: null },
  status: { type: String, enum: ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'MODIFICATION_REQUIRED', 'SENT', 'EXPIRED', 'ACCEPTED', 'DECLINED'], default: 'DRAFT' },
  items: [QuotationItemSchema],
  subtotal: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0.13 },
  tax: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  currency: { type: String, default: 'CAD' },
  validUntil: { type: Date, default: null },
  notes: { type: String, default: '' },
  terms: { type: String, default: '' },
  deliveryTerms: { type: String, default: '' },
  paymentTerms: { type: String, default: '' },
  warrantyTerms: { type: String, default: '' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  rejectionReason: { type: String, default: '' },
}, { timestamps: true });

QuotationSchema.pre('save', async function (next) {
  if (!this.quoteNumber) {
    const date = new Date();
    const prefix = `Q-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    const count = await mongoose.model('Quotation').countDocuments();
    this.quoteNumber = `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }
  this.subtotal = this.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  this.tax = this.subtotal * this.taxRate;
  this.total = this.subtotal + this.tax;
  next();
});

export default mongoose.model<IQuotation>('Quotation', QuotationSchema);
