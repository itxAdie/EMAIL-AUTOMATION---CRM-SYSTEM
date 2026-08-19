import { useState, useEffect } from 'react';
import { quotationApi } from '../services/api';
import type { Quotation } from '../services/types';
import { FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700', PENDING_APPROVAL: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800', REJECTED: 'bg-red-100 text-red-800',
  MODIFICATION_REQUIRED: 'bg-orange-100 text-orange-800', SENT: 'bg-blue-100 text-blue-800',
  EXPIRED: 'bg-gray-200 text-gray-500', ACCEPTED: 'bg-emerald-100 text-emerald-800', DECLINED: 'bg-red-100 text-red-800',
};

export default function Quotations() {
  const [items, setItems] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    quotationApi.list().then(res => { setItems(res.data.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load quotations'); setLoading(false); });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Quotations</h1>
      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FileText size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No quotations yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Quote #</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-500">Total</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map(q => (
                <tr key={q._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs">{q.quoteNumber}</td>
                  <td className="px-4 py-3 font-medium">{q.title}</td>
                  <td className="px-4 py-3 text-gray-500">{typeof q.customer === 'object' ? q.customer?.name : 'Unknown'}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[q.status] || 'bg-gray-100'}`}>{q.status?.replace(/_/g, ' ')}</span></td>
                  <td className="px-4 py-3 text-right font-semibold">${q.total.toLocaleString()} {q.currency}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{new Date(q.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
