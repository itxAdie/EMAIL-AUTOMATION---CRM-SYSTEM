import mongoose, { Schema, Document } from 'mongoose';

export type EmailStatus = 'NEW' | 'AI_PROCESSED' | 'WAITING_HUMAN' | 'DRAFT_READY' | 'APPROVED' | 'SENT' | 'CLOSED' | 'ESCALATED';

export type EmailCategory =
  | 'EXISTING_CUSTOMER_SUPPORT'
  | 'TECHNICAL_PROBLEM'
  | 'NEW_PRODUCT_INQUIRY'
  | 'SALES_LEAD'
  | 'PRICING_REQUEST'
  | 'QUOTATION_REQUEST'
  | 'MAINTENANCE_REQUEST'
  | 'SITE_VISIT_REQUEST'
  | 'TENDER_RFQ_RFP'
  | 'SUPPLIER'
  | 'INVOICE_PAYMENT'
  | 'SPAM_UNRELATED'
  | 'HUMAN_ATTENTION_REQUIRED';

export interface IEmail extends Document {
  messageId: string;
  sender: string;
  senderName: string;
  recipient: string;
  subject: string;
  body: string;
  receivedAt: Date;
  customer: mongoose.Types.ObjectId | null;
  company: mongoose.Types.ObjectId | null;
  classification: {
    category: EmailCategory;
    confidence: number;
    urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    sentiment: string;
    requiresHumanAttention: boolean;
    requiresHumanApproval: boolean;
  };
  extractedInformation: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    siteLocation: string;
    upsManufacturer: string;
    upsModel: string;
    upsCapacity: string;
    batteryModel: string;
    batteryType: string;
    errorCode: string;
    symptoms: string;
    productInterest: string;
    quantity: string;
    budget: string;
    requiredBackupTime: string;
    loadRequirement: string;
    phaseType: string;
  };
  missingInformation: string[];
  summary: string;
  customerIntent: string;
  recommendedAction: string;
  draftReply: string;
  status: EmailStatus;
  assignedTo: mongoose.Types.ObjectId | null;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EmailSchema = new Schema<IEmail>({
  messageId: { type: String, required: true, unique: true },
  sender: { type: String, required: true, lowercase: true, trim: true },
  senderName: { type: String, default: '' },
  recipient: { type: String, required: true },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  receivedAt: { type: Date, default: Date.now },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', default: null },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  classification: {
    category: { type: String, default: 'HUMAN_ATTENTION_REQUIRED' },
    confidence: { type: Number, default: 0 },
    urgency: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
    sentiment: { type: String, default: '' },
    requiresHumanAttention: { type: Boolean, default: true },
    requiresHumanApproval: { type: Boolean, default: false },
  },
  extractedInformation: {
    companyName: { type: String, default: '' },
    contactName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    siteLocation: { type: String, default: '' },
    upsManufacturer: { type: String, default: '' },
    upsModel: { type: String, default: '' },
    upsCapacity: { type: String, default: '' },
    batteryModel: { type: String, default: '' },
    batteryType: { type: String, default: '' },
    errorCode: { type: String, default: '' },
    symptoms: { type: String, default: '' },
    productInterest: { type: String, default: '' },
    quantity: { type: String, default: '' },
    budget: { type: String, default: '' },
    requiredBackupTime: { type: String, default: '' },
    loadRequirement: { type: String, default: '' },
    phaseType: { type: String, default: '' },
  },
  missingInformation: [{ type: String }],
  summary: { type: String, default: '' },
  customerIntent: { type: String, default: '' },
  recommendedAction: { type: String, default: '' },
  draftReply: { type: String, default: '' },
  status: { type: String, enum: ['NEW', 'AI_PROCESSED', 'WAITING_HUMAN', 'DRAFT_READY', 'APPROVED', 'SENT', 'CLOSED', 'ESCALATED'], default: 'NEW' },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

EmailSchema.index({ sender: 1 });
EmailSchema.index({ status: 1 });
EmailSchema.index({ 'classification.category': 1 });
EmailSchema.index({ receivedAt: -1 });

export default mongoose.model<IEmail>('Email', EmailSchema);
