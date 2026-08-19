import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer extends Document {
  name: string;
  email: string;
  phone: string;
  company: mongoose.Types.ObjectId;
  contact: mongoose.Types.ObjectId;
  status: 'active' | 'inactive' | 'lead' | 'archived';
  customerType: 'commercial' | 'industrial' | 'residential' | 'government' | 'other';
  tags: string[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>({
  name: { type: String, required: true, trim: true },
  email: { type: String, default: '', lowercase: true, trim: true },
  phone: { type: String, default: '' },
  company: { type: Schema.Types.ObjectId, ref: 'Company' },
  contact: { type: Schema.Types.ObjectId, ref: 'Contact' },
  status: { type: String, enum: ['active', 'inactive', 'lead', 'archived'], default: 'active' },
  customerType: { type: String, enum: ['commercial', 'industrial', 'residential', 'government', 'other'], default: 'commercial' },
  tags: [{ type: String }],
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model<ICustomer>('Customer', CustomerSchema);
