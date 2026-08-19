import mongoose, { Schema, Document } from 'mongoose';

export type FollowUpType = 'QUOTATION' | 'SALES' | 'TECHNICAL' | 'MAINTENANCE' | 'BATTERY_REPLACEMENT' | 'TENDER_DEADLINE' | 'CUSTOMER_RESPONSE' | 'GENERAL';
export type FollowUpStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'OVERDUE';

export interface IFollowUp extends Document {
  title: string;
  description: string;
  customer: mongoose.Types.ObjectId | null;
  company: mongoose.Types.ObjectId | null;
  relatedEntity: mongoose.Types.ObjectId | null;
  relatedEntityModel: string;
  type: FollowUpType;
  dueDate: Date;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: FollowUpStatus;
  notes: string;
  assignedTo: mongoose.Types.ObjectId | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const FollowUpSchema = new Schema<IFollowUp>({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', default: null },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  relatedEntity: { type: Schema.Types.ObjectId, default: null },
  relatedEntityModel: { type: String, default: '' },
  type: { type: String, enum: ['QUOTATION', 'SALES', 'TECHNICAL', 'MAINTENANCE', 'BATTERY_REPLACEMENT', 'TENDER_DEADLINE', 'CUSTOMER_RESPONSE', 'GENERAL'], default: 'GENERAL' },
  dueDate: { type: Date, required: true },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
  status: { type: String, enum: ['PENDING', 'COMPLETED', 'CANCELLED', 'OVERDUE'], default: 'PENDING' },
  notes: { type: String, default: '' },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

FollowUpSchema.index({ dueDate: 1 });
FollowUpSchema.index({ status: 1 });

export default mongoose.model<IFollowUp>('FollowUp', FollowUpSchema);
