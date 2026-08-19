import { callOpenAIWithJSON } from './openai.service';
import { emailClassificationPrompt } from './prompts/email-classification';
import { technicalSupportPrompt } from './prompts/technical-support';
import { salesQualificationPrompt } from './prompts/sales-qualification';
import { quotationPrompt } from './prompts/quotation';
import { KnowledgeDocument } from '../../models';
import { logger } from '../../utils/logger';

export interface EmailAnalysisResult {
  classification: {
    category: string;
    confidence: number;
    urgency: string;
    sentiment: string;
    requiresHumanAttention: boolean;
    requiresHumanApproval: boolean;
  };
  customerIntent: string;
  summary: string;
  extractedInformation: Record<string, string>;
  missingInformation: string[];
  recommendedAction: string;
  requiresTechnicalSupport: boolean;
  requiresPricing: boolean;
  requiresQuotation: boolean;
  requiresSiteVisit: boolean;
  draftReply: string;
}

export async function analyzeEmail(
  sender: string,
  subject: string,
  body: string,
  customerContext?: string
): Promise<EmailAnalysisResult> {
  const userMessage = buildEmailMessage(sender, subject, body, customerContext);

  try {
    const result = await callOpenAIWithJSON(emailClassificationPrompt, userMessage, {
      temperature: 0.2,
      maxTokens: 2000,
    });

    return validateAndNormalizeClassification(result);
  } catch (error: any) {
    logger.error('Email analysis failed:', error.message);
    return getFallbackClassification(subject, body);
  }
}

export interface TechnicalAnalysisResult {
  problemCategory: string;
  urgency: string;
  informationCollected: Record<string, string>;
  missingInformation: string[];
  remoteGuidancePossible: boolean;
  technicianInterventionRequired: boolean;
  siteVisitRecommended: boolean;
  diagnosticNotes: string;
  draftReply: string;
  escalationReason: string;
}

export async function analyzeTechnicalEmail(
  emailBody: string,
  extractedInfo: Record<string, string>,
  knowledgeBaseContext?: string
): Promise<TechnicalAnalysisResult> {
  const contextParts = [
    `Email content:\n${emailBody}`,
    `\nExtracted information: ${JSON.stringify(extractedInfo)}`,
  ];

  if (knowledgeBaseContext) {
    contextParts.push(`\nRelevant knowledge base information:\n${knowledgeBaseContext}`);
  }

  const userMessage = contextParts.join('\n');

  try {
    const result = await callOpenAIWithJSON(technicalSupportPrompt, userMessage, {
      temperature: 0.2,
      maxTokens: 2000,
    });

    return validateAndNormalizeTechnical(result);
  } catch (error: any) {
    logger.error('Technical analysis failed:', error.message);
    return getFallbackTechnicalAnalysis();
  }
}

export interface SalesAnalysisResult {
  intent: string;
  qualificationLevel: string;
  customerType: string;
  requirementsCollected: Record<string, string>;
  missingInformation: string[];
  leadScore: string;
  estimatedValue: string;
  draftReply: string;
  recommendedAction: string;
}

export async function analyzeSalesEmail(
  emailBody: string,
  extractedInfo: Record<string, string>
): Promise<SalesAnalysisResult> {
  const userMessage = `Email content:\n${emailBody}\n\nExtracted information: ${JSON.stringify(extractedInfo)}`;

  try {
    const result = await callOpenAIWithJSON(salesQualificationPrompt, userMessage, {
      temperature: 0.2,
      maxTokens: 2000,
    });

    return validateAndNormalizeSales(result);
  } catch (error: any) {
    logger.error('Sales analysis failed:', error.message);
    return getFallbackSalesAnalysis();
  }
}

export interface QuotationDraftResult {
  quotationTitle: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
    notes: string;
    priceConfirmed: boolean;
  }>;
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
  notes: string;
  terms: string;
  deliveryTerms: string;
  paymentTerms: string;
  warrantyTerms: string;
  validUntil: string;
  missingInformation: string[];
  draftReply: string;
  requiresPricingConfirmation: boolean;
  itemsNeedingPricing: string[];
}

export async function draftQuotation(
  emailBody: string,
  requirements: Record<string, string>,
  products?: string
): Promise<QuotationDraftResult> {
  const contextParts = [
    `Customer email:\n${emailBody}`,
    `\nCollected requirements: ${JSON.stringify(requirements)}`,
  ];

  if (products) {
    contextParts.push(`\nAvailable products from knowledge base:\n${products}`);
  }

  const userMessage = contextParts.join('\n');

  try {
    const result = await callOpenAIWithJSON(quotationPrompt, userMessage, {
      temperature: 0.2,
      maxTokens: 3000,
    });

    return validateAndNormalizeQuotation(result);
  } catch (error: any) {
    logger.error('Quotation drafting failed:', error.message);
    return getFallbackQuotationDraft();
  }
}

export async function getRelevantKnowledge(category: string, keywords: string[]): Promise<string> {
  try {
    const docs = await KnowledgeDocument.find({
      status: 'APPROVED',
      approved: true,
      $or: [
        { category },
        { tags: { $in: keywords } },
      ],
    }).limit(5);

    if (docs.length === 0) return '';

    return docs.map(doc => `--- ${doc.title} ---\n${doc.content}`).join('\n\n');
  } catch (error) {
    logger.error('Failed to fetch knowledge base:', error);
    return '';
  }
}

function buildEmailMessage(sender: string, subject: string, body: string, customerContext?: string): string {
  let message = `From: ${sender}\nSubject: ${subject}\n\nBody:\n${body}`;
  if (customerContext) {
    message += `\n\nCustomer context:\n${customerContext}`;
  }
  return message;
}

function validateAndNormalizeClassification(raw: any): EmailAnalysisResult {
  const validCategories = [
    'EXISTING_CUSTOMER_SUPPORT', 'TECHNICAL_PROBLEM', 'NEW_PRODUCT_INQUIRY',
    'SALES_LEAD', 'PRICING_REQUEST', 'QUOTATION_REQUEST', 'MAINTENANCE_REQUEST',
    'SITE_VISIT_REQUEST', 'TENDER_RFQ_RFP', 'SUPPLIER', 'INVOICE_PAYMENT',
    'SPAM_UNRELATED', 'HUMAN_ATTENTION_REQUIRED',
  ];
  const validUrgencies = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  return {
    classification: {
      category: validCategories.includes(raw.category) ? raw.category : 'HUMAN_ATTENTION_REQUIRED',
      confidence: typeof raw.confidence === 'number' ? Math.min(1, Math.max(0, raw.confidence)) : 0.5,
      urgency: validUrgencies.includes(raw.urgency) ? raw.urgency : 'MEDIUM',
      sentiment: typeof raw.sentiment === 'string' ? raw.sentiment : 'neutral',
      requiresHumanAttention: Boolean(raw.requiresHumanAttention),
      requiresHumanApproval: Boolean(raw.requiresHumanApproval),
    },
    customerIntent: typeof raw.customerIntent === 'string' ? raw.customerIntent : '',
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    extractedInformation: typeof raw.extractedInformation === 'object' && raw.extractedInformation ? raw.extractedInformation : {},
    missingInformation: Array.isArray(raw.missingInformation) ? raw.missingInformation : [],
    recommendedAction: typeof raw.recommendedAction === 'string' ? raw.recommendedAction : 'Review manually',
    requiresTechnicalSupport: Boolean(raw.requiresTechnicalSupport),
    requiresPricing: Boolean(raw.requiresPricing),
    requiresQuotation: Boolean(raw.requiresQuotation),
    requiresSiteVisit: Boolean(raw.requiresSiteVisit),
    draftReply: typeof raw.draftReply === 'string' ? raw.draftReply : '',
  };
}

function validateAndNormalizeTechnical(raw: any): TechnicalAnalysisResult {
  return {
    problemCategory: typeof raw.problemCategory === 'string' ? raw.problemCategory : 'OTHER',
    urgency: typeof raw.urgency === 'string' ? raw.urgency : 'MEDIUM',
    informationCollected: typeof raw.informationCollected === 'object' ? raw.informationCollected : {},
    missingInformation: Array.isArray(raw.missingInformation) ? raw.missingInformation : [],
    remoteGuidancePossible: Boolean(raw.remoteGuidancePossible),
    technicianInterventionRequired: Boolean(raw.technicianInterventionRequired),
    siteVisitRecommended: Boolean(raw.siteVisitRecommended),
    diagnosticNotes: typeof raw.diagnosticNotes === 'string' ? raw.diagnosticNotes : '',
    draftReply: typeof raw.draftReply === 'string' ? raw.draftReply : '',
    escalationReason: typeof raw.escalationReason === 'string' ? raw.escalationReason : '',
  };
}

function validateAndNormalizeSales(raw: any): SalesAnalysisResult {
  return {
    intent: typeof raw.intent === 'string' ? raw.intent : '',
    qualificationLevel: typeof raw.qualificationLevel === 'string' ? raw.qualificationLevel : 'UNQUALIFIED',
    customerType: typeof raw.customerType === 'string' ? raw.customerType : 'unknown',
    requirementsCollected: typeof raw.requirementsCollected === 'object' ? raw.requirementsCollected : {},
    missingInformation: Array.isArray(raw.missingInformation) ? raw.missingInformation : [],
    leadScore: typeof raw.leadScore === 'string' ? raw.leadScore : 'COLD',
    estimatedValue: typeof raw.estimatedValue === 'string' ? raw.estimatedValue : 'LOW',
    draftReply: typeof raw.draftReply === 'string' ? raw.draftReply : '',
    recommendedAction: typeof raw.recommendedAction === 'string' ? raw.recommendedAction : 'Review manually',
  };
}

function validateAndNormalizeQuotation(raw: any): QuotationDraftResult {
  return {
    quotationTitle: typeof raw.quotationTitle === 'string' ? raw.quotationTitle : 'Quotation Draft',
    items: Array.isArray(raw.items) ? raw.items.map((item: any) => ({
      description: typeof item.description === 'string' ? item.description : '',
      quantity: typeof item.quantity === 'number' ? item.quantity : 1,
      unitPrice: 0,
      total: 0,
      notes: typeof item.notes === 'string' ? item.notes : 'Requires pricing confirmation',
      priceConfirmed: false,
    })) : [],
    subtotal: 0,
    taxRate: typeof raw.taxRate === 'number' ? raw.taxRate : 0.13,
    tax: 0,
    total: 0,
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    terms: typeof raw.terms === 'string' ? raw.terms : 'Subject to final approval',
    deliveryTerms: typeof raw.deliveryTerms === 'string' ? raw.deliveryTerms : '',
    paymentTerms: typeof raw.paymentTerms === 'string' ? raw.paymentTerms : 'Net 30',
    warrantyTerms: typeof raw.warrantyTerms === 'string' ? raw.warrantyTerms : '',
    validUntil: typeof raw.validUntil === 'string' ? raw.validUntil : '30 days',
    missingInformation: Array.isArray(raw.missingInformation) ? raw.missingInformation : [],
    draftReply: typeof raw.draftReply === 'string' ? raw.draftReply : '',
    requiresPricingConfirmation: true,
    itemsNeedingPricing: Array.isArray(raw.itemsNeedingPricing) ? raw.itemsNeedingPricing : [],
  };
}

function getFallbackClassification(subject: string, body: string): EmailAnalysisResult {
  return {
    classification: {
      category: 'HUMAN_ATTENTION_REQUIRED',
      confidence: 0.1,
      urgency: 'MEDIUM',
      sentiment: 'unknown',
      requiresHumanAttention: true,
      requiresHumanApproval: false,
    },
    customerIntent: 'Unable to determine - AI analysis failed',
    summary: `Email requires manual review. Subject: ${subject}`,
    extractedInformation: {},
    missingInformation: ['AI analysis was unavailable'],
    recommendedAction: 'Manual review required - AI service unavailable',
    requiresTechnicalSupport: false,
    requiresPricing: false,
    requiresQuotation: false,
    requiresSiteVisit: false,
    draftReply: '',
  };
}

function getFallbackTechnicalAnalysis(): TechnicalAnalysisResult {
  return {
    problemCategory: 'OTHER',
    urgency: 'MEDIUM',
    informationCollected: {},
    missingInformation: ['AI analysis was unavailable - manual technical assessment required'],
    remoteGuidancePossible: false,
    technicianInterventionRequired: true,
    siteVisitRecommended: false,
    diagnosticNotes: 'AI technical analysis was unavailable. Manual review required.',
    draftReply: 'Thank you for contacting us regarding this technical issue. A member of our technical team will review your case and get back to you shortly.',
    escalationReason: 'AI service unavailable',
  };
}

function getFallbackSalesAnalysis(): SalesAnalysisResult {
  return {
    intent: 'Unable to determine - AI analysis failed',
    qualificationLevel: 'UNQUALIFIED',
    customerType: 'unknown',
    requirementsCollected: {},
    missingInformation: ['AI analysis was unavailable'],
    leadScore: 'COLD',
    estimatedValue: 'LOW',
    draftReply: 'Thank you for your inquiry. A member of our sales team will review your message and get back to you shortly.',
    recommendedAction: 'Manual review required',
  };
}

function getFallbackQuotationDraft(): QuotationDraftResult {
  return {
    quotationTitle: 'Quotation Draft - Manual Review Required',
    items: [],
    subtotal: 0,
    taxRate: 0.13,
    tax: 0,
    total: 0,
    notes: 'AI quotation drafting was unavailable. Manual review required.',
    terms: 'Subject to final approval',
    deliveryTerms: '',
    paymentTerms: 'Net 30',
    warrantyTerms: '',
    validUntil: '30 days',
    missingInformation: ['AI service was unavailable for quotation drafting'],
    draftReply: 'Thank you for your quotation request. Our team is preparing your quotation and will send it to you shortly.',
    requiresPricingConfirmation: true,
    itemsNeedingPricing: [],
  };
}
