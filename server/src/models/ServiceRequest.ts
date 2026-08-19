import mongoose, { Schema, Document } from 'mongoose';

export type ServiceRequestStatus = 'REQUESTED' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface IServiceRequest extends Document {
  requestNumber: string;
  title: string;
  description: string;
  customer: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId | null;
  technicalCase: mongoose.Types.ObjectId | null;
  serviceType: 'maintenance' | 'repair' | 'installation' | 'inspection' | 'battery_replacement' | 'emergency' | 'other';
  status: ServiceRequestStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  siteLocation: string;
  estimatedHours: number;
  travelTime: number;
  equipment: string[];
  materials: string[];
  assignedTechnicians: mongoose.Types.ObjectId[];
  scheduledDate: Date | null;
  completionDate: Date | null;
  notes: string;
  estimateRequiresHumanReview: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceRequestSchema = new Schema<IServiceRequest>({
  requestNumber: { type: String, unique: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  technicalCase: { type: Schema.Types.ObjectId, ref: 'TechnicalCase', default: null },
  serviceType: { type: String, enum: ['maintenance', 'repair', 'installation', 'inspection', 'battery_replacement', 'emergency', 'other'], default: 'maintenance' },
  status: { type: String, enum: ['REQUESTED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'], default: 'REQUESTED' },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
  siteLocation: { type: String, default: '' },
  estimatedHours: { type: Number, default: 0 },
  travelTime: { type: Number, default: 0 },
  equipment: [{ type: String }],
  materials: [{ type: String }],
  assignedTechnicians: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  scheduledDate: { type: Date, default: null },
  completionDate: { type: Date, default: null },
  notes: { type: String, default: '' },
  estimateRequiresHumanReview: { type: Boolean, default: true },
}, { timestamps: true });

ServiceRequestSchema.pre('save', async function (next) {
  if (!this.requestNumber) {
    const date = new Date();
    const prefix = `SR-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    const count = await mongoose.model('ServiceRequest').countDocuments();
    this.requestNumber = `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

export default mongoose.model<IServiceRequest>('ServiceRequest', ServiceRequestSchema);
