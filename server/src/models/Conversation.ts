import mongoose, { Schema, Document } from 'mongoose';

export interface IConversation extends Document {
  subject: string;
  customer: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId | null;
  emails: mongoose.Types.ObjectId[];
  status: 'open' | 'closed' | 'archived';
  category: string;
  assignedTo: mongoose.Types.ObjectId | null;
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>({
  subject: { type: String, required: true },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  emails: [{ type: Schema.Types.ObjectId, ref: 'Email' }],
  status: { type: String, enum: ['open', 'closed', 'archived'], default: 'open' },
  category: { type: String, default: '' },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  lastActivityAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model<IConversation>('Conversation', ConversationSchema);
