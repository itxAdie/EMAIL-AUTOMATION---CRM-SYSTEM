import mongoose, { Schema, Document } from 'mongoose';

export type TechnicalCaseStatus = 'OPEN' | 'DIAGNOSING' | 'AWAITING_INFO' | 'IN_PROGRESS' | 'WAITING_PARTS' | 'SITE_VISIT_REQUIRED' | 'RESOLVED' | 'CLOSED' | 'ESCALATED';

export interface ITechnicalCase extends Document {
  caseNumber: string;
  title: string;
  description: string;
  customer: mongoose.Types.ObjectId;
  company: mongoose.Types.ObjectId | null;
  email: mongoose.Types.ObjectId | null;
  status: TechnicalCaseStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: string;
  problemCategory: string;
  siteLocation: string;
  equipment: {
    upsManufacturer: string;
    upsModel: string;
    upsCapacity: string;
    batteryModel: string;
    batteryType: string;
    installationDate: Date | null;
    systemAge: string;
    errorCode: string;
    alarmMessage: string;
    symptoms: string;
    loadInformation: string;
    backupDuration: string;
    recentMaintenance: string;
    recentBatteryReplacement: string;
    environmentalConditions: string;
  };
  diagnosticNotes: string;
  resolution: string;
  remoteGuidancePossible: boolean;
  technicianInterventionRequired: boolean;
  siteVisitRecommended: boolean;
  assignedTo: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

let caseCounter = 0;

const TechnicalCaseSchema = new Schema<ITechnicalCase>({
  caseNumber: { type: String, unique: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  company: { type: Schema.Types.ObjectId, ref: 'Company', default: null },
  email: { type: Schema.Types.ObjectId, ref: 'Email', default: null },
  status: { type: String, enum: ['OPEN', 'DIAGNOSING', 'AWAITING_INFO', 'IN_PROGRESS', 'WAITING_PARTS', 'SITE_VISIT_REQUIRED', 'RESOLVED', 'CLOSED', 'ESCALATED'], default: 'OPEN' },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
  category: { type: String, default: '' },
  problemCategory: { type: String, default: '' },
  siteLocation: { type: String, default: '' },
  equipment: {
    upsManufacturer: { type: String, default: '' },
    upsModel: { type: String, default: '' },
    upsCapacity: { type: String, default: '' },
    batteryModel: { type: String, default: '' },
    batteryType: { type: String, default: '' },
    installationDate: { type: Date, default: null },
    systemAge: { type: String, default: '' },
    errorCode: { type: String, default: '' },
    alarmMessage: { type: String, default: '' },
    symptoms: { type: String, default: '' },
    loadInformation: { type: String, default: '' },
    backupDuration: { type: String, default: '' },
    recentMaintenance: { type: String, default: '' },
    recentBatteryReplacement: { type: String, default: '' },
    environmentalConditions: { type: String, default: '' },
  },
  diagnosticNotes: { type: String, default: '' },
  resolution: { type: String, default: '' },
  remoteGuidancePossible: { type: Boolean, default: false },
  technicianInterventionRequired: { type: Boolean, default: false },
  siteVisitRecommended: { type: Boolean, default: false },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

TechnicalCaseSchema.pre('save', async function (next) {
  if (!this.caseNumber) {
    caseCounter++;
    const date = new Date();
    const prefix = `TC-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
    this.caseNumber = `${prefix}-${String(caseCounter).padStart(4, '0')}`;
  }
  next();
});

export default mongoose.model<ITechnicalCase>('TechnicalCase', TechnicalCaseSchema);
