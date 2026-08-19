import mongoose, { Schema, Document } from 'mongoose';

export interface ITender extends Document {
  tenderNumber: string;
  title: string;
  description: string;
  customer: mongoose.Types.ObjectId | null;
  company: mongoose.Types.ObjectId | null;
  email: mongoose.Types.ObjectId | null;
  opportunity: mongoose.Types.ObjectId | null;
  status: 'IDENTIFIED' | 'REVIEWING' | 'PREPARING' | 'SUBMITTED' | 'WON' | 'LOST' | 'EXPIRED';
  deadline: Date | null;
  products: string[];
  services: string[];
  technicalRequirements: string[];
  requiredDocuments: string[];
  estimatedValue: number;
  currency: string;
  summary: string;
  assignedTo: mongoose.Types.ObjectId | null;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const TenderSchema = new Schema<ITender>({
  tenderNumber: { type: String, unique: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', default: null },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  email: { type: Schema.Types.ObjectId, ref: 'Email', default: null },
  opportunity: { type: Schema.Types.ObjectId, ref: 'Opportunity', default: null },
  status: { type: String, enum: ['IDENTIFIED', 'REVIEWING', 'PREPARING', 'SUBMITTED', 'WON', 'LOST', 'EXPIRED'], default: 'IDENTIFIED' },
  deadline: { type: Date, default: null },
  products: [{ type: String }],
  services: [{ type: String }],
  technicalRequirements: [{ type: String }],
  requiredDocuments: [{ type: String }],
  estimatedValue: { type: Number, default: 0 },
  currency: { type: String, default: 'CAD' },
  summary: { type: String, default: '' },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  notes: { type: String, default: '' },
}, { timestamps: true });

TenderSchema.pre('save', async function (next) {
  if (!this.tenderNumber) {
    const date = new Date();
    const prefix = `TN-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    const count = await mongoose.model('Tender').countDocuments();
    this.tenderNumber = `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

export default mongoose.model<ITender>('Tender', TenderSchema);
