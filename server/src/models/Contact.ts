import mongoose, { Schema, Document } from 'mongoose';

export interface IContact extends Document {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  mobile: string;
  jobTitle: string;
  company: mongoose.Types.ObjectId;
  isPrimary: boolean;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactSchema = new Schema<IContact>({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, default: '', lowercase: true, trim: true },
  phone: { type: String, default: '' },
  mobile: { type: String, default: '' },
  jobTitle: { type: String, default: '' },
  company: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
  isPrimary: { type: Boolean, default: false },
  notes: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model<IContact>('Contact', ContactSchema);
