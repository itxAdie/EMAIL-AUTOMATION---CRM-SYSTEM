import axios from 'axios';
import type { ApiResponse, DashboardData, Email, Customer, Company, Lead, Opportunity, TechnicalCase, Quotation, ApprovalRequest, FollowUp, Tender, AuditLog, KnowledgeDocument, ServiceRequest } from './types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error?.message || 'An error occurred';
    console.error('API Error:', message);
    return Promise.reject(error);
  }
);

export const dashboardApi = {
  get: () => api.get<ApiResponse<DashboardData>>('/dashboard'),
};

export const emailApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<Email[]>>('/emails', { params }),
  get: (id: string) => api.get<ApiResponse<Email>>(`/emails/${id}`),
  create: (data: Partial<Email>) => api.post<ApiResponse<Email>>('/emails', data),
  analyze: (id: string) => api.post<ApiResponse<{ email: Email; analysis: any }>>(`/emails/${id}/analyze`),
  draft: (id: string) => api.post<ApiResponse<{ email: Email }>>(`/emails/${id}/draft`),
  approve: (id: string) => api.post<ApiResponse<Email>>(`/emails/${id}/approve`),
  escalate: (id: string, reason?: string) => api.post<ApiResponse<Email>>(`/emails/${id}/escalate`, { reason }),
  markRead: (id: string) => api.patch<ApiResponse<Email>>(`/emails/${id}/read`),
  stats: () => api.get<ApiResponse<any>>('/emails/stats'),
};

export const customerApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<Customer[]>>('/customers', { params }),
  get: (id: string) => api.get<ApiResponse<Customer>>(`/customers/${id}`),
  create: (data: Partial<Customer>) => api.post<ApiResponse<Customer>>('/customers', data),
  update: (id: string, data: Partial<Customer>) => api.put<ApiResponse<Customer>>(`/customers/${id}`, data),
};

export const companyApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<Company[]>>('/companies', { params }),
  get: (id: string) => api.get<ApiResponse<Company>>(`/companies/${id}`),
  create: (data: Partial<Company>) => api.post<ApiResponse<Company>>('/companies', data),
  update: (id: string, data: Partial<Company>) => api.put<ApiResponse<Company>>(`/companies/${id}`, data),
};

export const leadApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<Lead[]>>('/leads', { params }),
  get: (id: string) => api.get<ApiResponse<Lead>>(`/leads/${id}`),
  create: (data: Partial<Lead>) => api.post<ApiResponse<Lead>>('/leads', data),
  update: (id: string, data: Partial<Lead>) => api.put<ApiResponse<Lead>>(`/leads/${id}`, data),
};

export const opportunityApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<Opportunity[]>>('/opportunities', { params }),
  get: (id: string) => api.get<ApiResponse<Opportunity>>(`/opportunities/${id}`),
  create: (data: Partial<Opportunity>) => api.post<ApiResponse<Opportunity>>('/opportunities', data),
  update: (id: string, data: Partial<Opportunity>) => api.put<ApiResponse<Opportunity>>(`/opportunities/${id}`, data),
};

export const technicalCaseApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<TechnicalCase[]>>('/technical-cases', { params }),
  get: (id: string) => api.get<ApiResponse<TechnicalCase>>(`/technical-cases/${id}`),
  create: (data: Partial<TechnicalCase>) => api.post<ApiResponse<TechnicalCase>>('/technical-cases', data),
  update: (id: string, data: Partial<TechnicalCase>) => api.put<ApiResponse<TechnicalCase>>(`/technical-cases/${id}`, data),
  stats: () => api.get<ApiResponse<any>>('/technical-cases/stats'),
};

export const quotationApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<Quotation[]>>('/quotations', { params }),
  get: (id: string) => api.get<ApiResponse<Quotation>>(`/quotations/${id}`),
  create: (data: Partial<Quotation>) => api.post<ApiResponse<Quotation>>('/quotations', data),
  update: (id: string, data: Partial<Quotation>) => api.put<ApiResponse<Quotation>>(`/quotations/${id}`, data),
  submitForApproval: (id: string) => api.post<ApiResponse<Quotation>>(`/quotations/${id}/submit-for-approval`),
};

export const approvalApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<ApprovalRequest[]>>('/approvals', { params }),
  get: (id: string) => api.get<ApiResponse<ApprovalRequest>>(`/approvals/${id}`),
  create: (data: Partial<ApprovalRequest>) => api.post<ApiResponse<ApprovalRequest>>('/approvals', data),
  approve: (id: string, comments?: string) => api.post<ApiResponse<ApprovalRequest>>(`/approvals/${id}/approve`, { comments }),
  reject: (id: string, reason?: string, comments?: string) => api.post<ApiResponse<ApprovalRequest>>(`/approvals/${id}/reject`, { reason, comments }),
  requestChanges: (id: string, modifications?: string, comments?: string) => api.post<ApiResponse<ApprovalRequest>>(`/approvals/${id}/request-changes`, { modifications, comments }),
};

export const followUpApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<FollowUp[]>>('/followups', { params }),
  get: (id: string) => api.get<ApiResponse<FollowUp>>(`/followups/${id}`),
  create: (data: Partial<FollowUp>) => api.post<ApiResponse<FollowUp>>('/followups', data),
  update: (id: string, data: Partial<FollowUp>) => api.put<ApiResponse<FollowUp>>(`/followups/${id}`, data),
  complete: (id: string, notes?: string) => api.post<ApiResponse<FollowUp>>(`/followups/${id}/complete`, { notes }),
  cancel: (id: string) => api.post<ApiResponse<FollowUp>>(`/followups/${id}/cancel`),
  stats: () => api.get<ApiResponse<any>>('/followups/stats'),
};

export const knowledgeApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<KnowledgeDocument[]>>('/knowledge', { params }),
  get: (id: string) => api.get<ApiResponse<KnowledgeDocument>>(`/knowledge/${id}`),
  create: (data: Partial<KnowledgeDocument>) => api.post<ApiResponse<KnowledgeDocument>>('/knowledge', data),
  update: (id: string, data: Partial<KnowledgeDocument>) => api.put<ApiResponse<KnowledgeDocument>>(`/knowledge/${id}`, data),
  approve: (id: string) => api.post<ApiResponse<KnowledgeDocument>>(`/knowledge/${id}/approve`),
};

export const tenderApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<Tender[]>>('/tenders', { params }),
  get: (id: string) => api.get<ApiResponse<Tender>>(`/tenders/${id}`),
  create: (data: Partial<Tender>) => api.post<ApiResponse<Tender>>('/tenders', data),
  update: (id: string, data: Partial<Tender>) => api.put<ApiResponse<Tender>>(`/tenders/${id}`, data),
};

export const serviceRequestApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<ServiceRequest[]>>('/service-requests', { params }),
  get: (id: string) => api.get<ApiResponse<ServiceRequest>>(`/service-requests/${id}`),
  create: (data: Partial<ServiceRequest>) => api.post<ApiResponse<ServiceRequest>>('/service-requests', data),
  update: (id: string, data: Partial<ServiceRequest>) => api.put<ApiResponse<ServiceRequest>>(`/service-requests/${id}`, data),
};

export const auditLogApi = {
  list: (params?: Record<string, string>) => api.get<ApiResponse<AuditLog[]>>('/audit-logs', { params }),
};
