import { useState, useEffect } from 'react';
import { emailApi } from '../services/api';
import type { Email } from '../services/types';
import { Mail, AlertTriangle, Clock, CheckCircle, Eye, Bot, Send, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800',
  AI_PROCESSED: 'bg-purple-100 text-purple-800',
  WAITING_HUMAN: 'bg-amber-100 text-amber-800',
  DRAFT_READY: 'bg-green-100 text-green-800',
  APPROVED: 'bg-emerald-100 text-emerald-800',
  SENT: 'bg-gray-100 text-gray-800',
  CLOSED: 'bg-slate-100 text-slate-600',
  ESCALATED: 'bg-red-100 text-red-800',
};

const urgencyColors: Record<string, string> = {
  LOW: 'text-gray-500',
  MEDIUM: 'text-blue-600',
  HIGH: 'text-orange-600',
  CRITICAL: 'text-red-600 font-bold',
};

const categoryLabels: Record<string, string> = {
  EXISTING_CUSTOMER_SUPPORT: 'Customer Support',
  TECHNICAL_PROBLEM: 'Technical Problem',
  NEW_PRODUCT_INQUIRY: 'Product Inquiry',
  SALES_LEAD: 'Sales Lead',
  PRICING_REQUEST: 'Pricing Request',
  QUOTATION_REQUEST: 'Quotation Request',
  MAINTENANCE_REQUEST: 'Maintenance Request',
  SITE_VISIT_REQUEST: 'Site Visit',
  TENDER_RFQ_RFP: 'Tender/RFQ/RFP',
  SUPPLIER: 'Supplier',
  INVOICE_PAYMENT: 'Invoice/Payment',
  SPAM_UNRELATED: 'Spam/Unrelated',
  HUMAN_ATTENTION_REQUIRED: 'Needs Review',
};

export default function Inbox() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showNewEmail, setShowNewEmail] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newEmail, setNewEmail] = useState({ sender: '', senderName: '', subject: '', body: '' });

  const loadEmails = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== 'all') params.status = filter;
      const res = await emailApi.list(params);
      setEmails(res.data.data);
    } catch {
      toast.error('Failed to load emails');
    }
    setLoading(false);
  };

  useEffect(() => { loadEmails(); }, [filter]);

  const handleCreateEmail = async () => {
    if (!newEmail.sender || !newEmail.subject || !newEmail.body) {
      toast.error('Sender, subject, and body are required');
      return;
    }
    try {
      await emailApi.create(newEmail);
      toast.success('Email created');
      setShowNewEmail(false);
      setNewEmail({ sender: '', senderName: '', subject: '', body: '' });
      loadEmails();
    } catch {
      toast.error('Failed to create email');
    }
  };

  const handleAnalyze = async (id: string) => {
    setAnalyzing(true);
    try {
      const res = await emailApi.analyze(id);
      setSelectedEmail(res.data.data.email);
      toast.success('Email analyzed');
      loadEmails();
    } catch {
      toast.error('Failed to analyze email');
    }
    setAnalyzing(false);
  };

  const handleApprove = async (id: string) => {
    try {
      await emailApi.approve(id);
      toast.success('Email approved');
      loadEmails();
      setSelectedEmail(null);
    } catch {
      toast.error('Failed to approve email');
    }
  };

  const handleEscalate = async (id: string) => {
    try {
      await emailApi.escalate(id, 'Escalated from inbox');
      toast.success('Email escalated');
      loadEmails();
      setSelectedEmail(null);
    } catch {
      toast.error('Failed to escalate email');
    }
  };

  const handleDraft = async (id: string) => {
    setAnalyzing(true);
    try {
      const res = await emailApi.draft(id);
      setSelectedEmail(res.data.data.email);
      toast.success('Draft generated');
      loadEmails();
    } catch {
      toast.error('Failed to generate draft');
    }
    setAnalyzing(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Email Inbox</h1>
        <button
          onClick={() => setShowNewEmail(!showNewEmail)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          + New Email
        </button>
      </div>

      {showNewEmail && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <h3 className="font-semibold mb-3">Paste Email</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Sender email"
              value={newEmail.sender}
              onChange={e => setNewEmail({ ...newEmail, sender: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              placeholder="Sender name (optional)"
              value={newEmail.senderName}
              onChange={e => setNewEmail({ ...newEmail, senderName: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <input
            placeholder="Subject"
            value={newEmail.subject}
            onChange={e => setNewEmail({ ...newEmail, subject: e.target.value })}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full mt-3"
          />
          <textarea
            placeholder="Email body"
            value={newEmail.body}
            onChange={e => setNewEmail({ ...newEmail, body: e.target.value })}
            rows={6}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full mt-3"
          />
          <div className="flex gap-2 mt-3">
            <button onClick={handleCreateEmail} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
              Save & Process
            </button>
            <button onClick={() => setShowNewEmail(false)} className="text-gray-500 px-4 py-2 text-sm hover:text-gray-700">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-4">
        {['all', 'NEW', 'AI_PROCESSED', 'WAITING_HUMAN', 'DRAFT_READY', 'ESCALATED'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {s === 'all' ? 'All' : s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        <div className={`${selectedEmail ? 'w-1/2' : 'w-full'} transition-all`}>
          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading...</div>
          ) : emails.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Mail size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No emails found</p>
              <p className="text-sm text-gray-400 mt-1">Paste an email to get started</p>
            </div>
          ) : (
            <div className="space-y-2">
              {emails.map(email => (
                <div
                  key={email._id}
                  onClick={() => { setSelectedEmail(email); emailApi.markRead(email._id); }}
                  className={`bg-white rounded-lg border p-4 cursor-pointer hover:border-blue-300 transition-colors ${
                    selectedEmail?._id === email._id ? 'border-blue-500 ring-1 ring-blue-200' : 'border-gray-200'
                  } ${!email.isRead ? 'border-l-4 border-l-blue-500' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm truncate">{email.senderName || email.sender}</span>
                        <span className="text-xs text-gray-400">{email.sender}</span>
                        {email.classification?.requiresHumanAttention && (
                          <AlertTriangle size={14} className="text-amber-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm font-medium text-gray-800 truncate">{email.subject}</p>
                      <p className="text-xs text-gray-400 mt-1 truncate">{email.summary || email.body.substring(0, 100)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 ml-3 flex-shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[email.status] || 'bg-gray-100'}`}>
                        {email.status?.replace(/_/g, ' ')}
                      </span>
                      {email.classification?.category && (
                        <span className="text-xs text-gray-400">
                          {categoryLabels[email.classification.category] || email.classification.category}
                        </span>
                      )}
                      {email.classification?.urgency && (
                        <span className={`text-xs ${urgencyColors[email.classification.urgency]}`}>
                          {email.classification.urgency}
                        </span>
                      )}
                      {email.classification?.confidence > 0 && (
                        <span className="text-xs text-gray-400">
                          {Math.round(email.classification.confidence * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedEmail && (
          <div className="w-1/2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-6">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">{selectedEmail.subject}</h3>
                  <button onClick={() => setSelectedEmail(null)} className="text-gray-400 hover:text-gray-600 text-sm">Close</button>
                </div>
                <p className="text-sm text-gray-500">From: {selectedEmail.senderName || ''} &lt;{selectedEmail.sender}&gt;</p>
                <p className="text-xs text-gray-400">{new Date(selectedEmail.receivedAt).toLocaleString()}</p>
              </div>

              <div className="p-4 border-b border-gray-200 max-h-48 overflow-y-auto">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedEmail.body}</p>
              </div>

              <div className="p-4">
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => handleAnalyze(selectedEmail._id)}
                    disabled={analyzing}
                    className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-purple-700 disabled:opacity-50 flex items-center gap-1"
                  >
                    <Bot size={14} /> {analyzing ? 'Analyzing...' : 'AI Analyze'}
                  </button>
                  <button
                    onClick={() => handleDraft(selectedEmail._id)}
                    disabled={analyzing}
                    className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700 disabled:opacity-50 flex items-center gap-1"
                  >
                    <Send size={14} /> Draft Reply
                  </button>
                  <button
                    onClick={() => handleApprove(selectedEmail._id)}
                    className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700 flex items-center gap-1"
                  >
                    <CheckCircle size={14} /> Approve & Send
                  </button>
                  <button
                    onClick={() => handleEscalate(selectedEmail._id)}
                    className="bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-200 flex items-center gap-1"
                  >
                    <ArrowUpRight size={14} /> Escalate
                  </button>
                </div>

                {selectedEmail.summary && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Summary</h4>
                    <p className="text-sm text-gray-700">{selectedEmail.summary}</p>
                  </div>
                )}

                {selectedEmail.classification?.category && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Classification</h4>
                    <div className="flex flex-wrap gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColors[selectedEmail.status] || 'bg-gray-100'}`}>
                        {categoryLabels[selectedEmail.classification.category] || selectedEmail.classification.category}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${urgencyColors[selectedEmail.classification.urgency] === 'text-red-600 font-bold' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                        {selectedEmail.classification.urgency}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                        {Math.round((selectedEmail.classification.confidence || 0) * 100)}% confidence
                      </span>
                    </div>
                  </div>
                )}

                {selectedEmail.customerIntent && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Customer Intent</h4>
                    <p className="text-sm text-gray-700">{selectedEmail.customerIntent}</p>
                  </div>
                )}

                {selectedEmail.extractedInformation && Object.values(selectedEmail.extractedInformation).some(v => v) && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Extracted Information</h4>
                    <div className="grid grid-cols-2 gap-1">
                      {Object.entries(selectedEmail.extractedInformation).filter(([, v]) => v).map(([k, v]) => (
                        <div key={k} className="text-xs">
                          <span className="text-gray-400">{k.replace(/([A-Z])/g, ' $1').trim()}:</span>{' '}
                          <span className="text-gray-700">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedEmail.missingInformation && selectedEmail.missingInformation.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Missing Information</h4>
                    <ul className="list-disc list-inside text-sm text-gray-600">
                      {selectedEmail.missingInformation.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedEmail.recommendedAction && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Recommended Action</h4>
                    <p className="text-sm text-gray-700">{selectedEmail.recommendedAction}</p>
                  </div>
                )}

                {selectedEmail.draftReply && (
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Draft Reply</h4>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-gray-700 whitespace-pre-wrap">
                      {selectedEmail.draftReply}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
