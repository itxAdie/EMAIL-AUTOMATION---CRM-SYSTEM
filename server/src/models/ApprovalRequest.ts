import mongoose, { Schema, Document } from 'mongoose';

export type ApprovalType = 'QUOTATION' | 'PRICING' | 'DISCOUNT' | 'SERVICE_ESTIMATE' | 'TENDER_SUBMISSION' | 'CONTRACT' | 'TECHNICAL_RECOMMENDATION' | 'OTHER';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'MODIFICATION_REQUESTED';

export interface IApprovalRequest extends Document {
  type: ApprovalType;
  title: string;
  description: string;
  relatedEntity: mongoose.Types.ObjectId;
  relatedEntityModel: string;
  requestedBy: mongoose.Types.ObjectId | null;
  requestedAt: Date;
  status: ApprovalStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  data: Record<string, any>;
  comments: string;
  approvedBy: mongoose.Types.ObjectId | null;
  approvedAt: Date | null;
  rejectionReason: string;
  modifications: string;
  createdAt: Date;
  updatedAt: Date;
}

const ApprovalRequestSchema = new Schema<IApprovalRequest>({
  type: { type: String, enum: ['QUOTATION', 'PRICING', 'DISCOUNT', 'SERVICE_ESTIMATE', 'TENDER_SUBMISSION', 'CONTRACT', 'TECHNICAL_RECOMMENDATION', 'OTHER'], required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  relatedEntity: { type: Schema.Types.ObjectId, required: true },
  relatedEntityModel: { type: String, required: true },
  requestedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  requestedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'MODIFICATION_REQUESTED'], default: 'PENDING' },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
  data: { type: Schema.Types.Mixed, default: {} },
  comments: { type: String, default: '' },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  rejectionReason: { type: String, default: '' },
  modifications: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model<IApprovalRequest>('ApprovalRequest', ApprovalRequestSchema);
