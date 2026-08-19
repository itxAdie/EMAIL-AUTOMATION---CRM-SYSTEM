export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  error?: {
    message: string;
    details?: any[];
  };
}

export interface DashboardData {
  emails: {
    new: number;
    aiProcessed: number;
    waitingHuman: number;
    stats: Array<{ _id: string; count: number }>;
  };
  technicalCases: { open: number };
  sales: { newLeads: number; activeOpportunities: number };
  quotations: { pending: number };
  approvals: { pending: number };
  followUps: { due: number; overdue: number };
  tenders: { upcoming: number };
  crm: { totalCustomers: number; totalCompanies: number };
  recentActivity: AuditLog[];
  recentAIActivity: AuditLog[];
}

export interface Email {
  _id: string;
  messageId: string;
  sender: string;
  senderName: string;
  recipient: string;
  subject: string;
  body: string;
  receivedAt: string;
  customer: any;
  company: any;
  classification: {
    category: string;
    confidence: number;
    urgency: string;
    sentiment: string;
    requiresHumanAttention: boolean;
    requiresHumanApproval: boolean;
  };
  extractedInformation: Record<string, string>;
  missingInformation: string[];
  summary: string;
  customerIntent: string;
  recommendedAction: string;
  draftReply: string;
  status: string;
  isRead: boolean;
  createdAt: string;
}

export interface Customer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  company: any;
  contact: any;
  status: string;
  customerType: string;
  tags: string[];
  notes: string;
  emails?: Email[];
  leads?: Lead[];
  opportunities?: Opportunity[];
  technicalCases?: TechnicalCase[];
  quotations?: Quotation[];
  followUps?: FollowUp[];
  createdAt: string;
}

export interface Company {
  _id: string;
  name: string;
  industry: string;
  website: string;
  phone: string;
  email: string;
  address: {
    street: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  };
  status: string;
  createdAt: string;
}

export interface Lead {
  _id: string;
  title: string;
  description: string;
  customer: any;
  company: any;
  source: string;
  status: string;
  value: number;
  currency: string;
  probability: number;
  expectedCloseDate: string | null;
  createdAt: string;
}

export interface Opportunity {
  _id: string;
  title: string;
  description: string;
  customer: any;
  company: any;
  status: string;
  value: number;
  currency: string;
  probability: number;
  expectedCloseDate: string | null;
  products: string[];
  services: string[];
  createdAt: string;
}

export interface TechnicalCase {
  _id: string;
  caseNumber: string;
  title: string;
  description: string;
  customer: any;
  company: any;
  status: string;
  priority: string;
  category: string;
  problemCategory: string;
  siteLocation: string;
  equipment: Record<string, string>;
  diagnosticNotes: string;
  resolution: string;
  remoteGuidancePossible: boolean;
  technicianInterventionRequired: boolean;
  siteVisitRecommended: boolean;
  createdAt: string;
}

export interface Quotation {
  _id: string;
  quoteNumber: string;
  title: string;
  customer: any;
  company: any;
  status: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
    notes: string;
  }>;
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
  currency: string;
  validUntil: string | null;
  createdAt: string;
}

export interface ApprovalRequest {
  _id: string;
  type: string;
  title: string;
  description: string;
  relatedEntity: any;
  relatedEntityModel: string;
  requestedBy: any;
  requestedAt: string;
  status: string;
  priority: string;
  data: Record<string, any>;
  comments: string;
  approvedBy: any;
  approvedAt: string | null;
  rejectionReason: string;
  createdAt: string;
}

export interface FollowUp {
  _id: string;
  title: string;
  description: string;
  customer: any;
  company: any;
  type: string;
  dueDate: string;
  priority: string;
  status: string;
  notes: string;
  assignedTo: any;
  completedAt: string | null;
  createdAt: string;
}

export interface Tender {
  _id: string;
  tenderNumber: string;
  title: string;
  description: string;
  customer: any;
  company: any;
  status: string;
  deadline: string | null;
  products: string[];
  services: string[];
  estimatedValue: number;
  currency: string;
  summary: string;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  timestamp: string;
  user: string;
  action: string;
  entityType: string;
  entityId: string;
  isAIGenerated: boolean;
  newValue: Record<string, any> | null;
  metadata: Record<string, any>;
}

export interface KnowledgeDocument {
  _id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
  status: string;
  version: number;
  approved: boolean;
  createdAt: string;
}

export interface ServiceRequest {
  _id: string;
  requestNumber: string;
  title: string;
  description: string;
  customer: any;
  serviceType: string;
  status: string;
  priority: string;
  siteLocation: string;
  estimatedHours: number;
  createdAt: string;
}
