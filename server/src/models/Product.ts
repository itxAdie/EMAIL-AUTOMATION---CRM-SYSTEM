import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  category: 'UPS' | 'BATTERY' | 'CHARGER' | 'ACCESSORY' | 'SERVICE' | 'OTHER';
  brand: string;
  modelNumber: string;
  description: string;
  specifications: Record<string, string>;
  capacity: string;
  voltage: string;
  price: number;
  currency: string;
  isActive: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['UPS', 'BATTERY', 'CHARGER', 'ACCESSORY', 'SERVICE', 'OTHER'], required: true },
  brand: { type: String, default: '' },
  modelNumber: { type: String, default: '' },
  description: { type: String, default: '' },
  specifications: { type: Schema.Types.Mixed, default: {} },
  capacity: { type: String, default: '' },
  voltage: { type: String, default: '' },
  price: { type: Number, default: 0 },
  currency: { type: String, default: 'CAD' },
  isActive: { type: Boolean, default: true },
  tags: [{ type: String }],
}, { timestamps: true });

export default mongoose.model<IProduct>('Product', ProductSchema);
