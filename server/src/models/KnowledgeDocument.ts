import mongoose, { Schema, Document } from 'mongoose';

export interface IKnowledgeDocument extends Document {
  title: string;
  category: 'UPS_PRODUCT' | 'BATTERY_PRODUCT' | 'TROUBLESHOOTING' | 'SERVICE_POLICY' | 'WARRANTY' | 'INSTALLATION' | 'PRICING_RULE' | 'QUOTATION_TEMPLATE' | 'PROCEDURE' | 'FAQ' | 'OTHER';
  content: string;
  tags: string[];
  status: 'DRAFT' | 'REVIEW' | 'APPROVED' | 'ARCHIVED';
  version: number;
  approved: boolean;
  createdBy: mongoose.Types.ObjectId | null;
  updatedBy: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const KnowledgeDocumentSchema = new Schema<IKnowledgeDocument>({
  title: { type: String, required: true, trim: true },
  category: { type: String, enum: ['UPS_PRODUCT', 'BATTERY_PRODUCT', 'TROUBLESHOOTING', 'SERVICE_POLICY', 'WARRANTY', 'INSTALLATION', 'PRICING_RULE', 'QUOTATION_TEMPLATE', 'PROCEDURE', 'FAQ', 'OTHER'], required: true },
  content: { type: String, required: true },
  tags: [{ type: String }],
  status: { type: String, enum: ['DRAFT', 'REVIEW', 'APPROVED', 'ARCHIVED'], default: 'DRAFT' },
  version: { type: Number, default: 1 },
  approved: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

export default mongoose.model<IKnowledgeDocument>('KnowledgeDocument', KnowledgeDocumentSchema);
