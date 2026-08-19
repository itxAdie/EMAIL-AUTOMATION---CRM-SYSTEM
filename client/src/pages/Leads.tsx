import { useState, useEffect } from 'react';
import { leadApi } from '../services/api';
import type { Lead } from '../services/types';
import { Target, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800', QUALIFYING: 'bg-yellow-100 text-yellow-800',
  QUALIFIED: 'bg-green-100 text-green-800', QUOTATION_REQUESTED: 'bg-purple-100 text-purple-800',
  QUOTE_DRAFTED: 'bg-indigo-100 text-indigo-800', QUOTE_SENT: 'bg-cyan-100 text-cyan-800',
  NEGOTIATION: 'bg-orange-100 text-orange-800', WON: 'bg-emerald-100 text-emerald-800',
  LOST: 'bg-red-100 text-red-800',
};

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== 'all') params.status = filter;
      const res = await leadApi.list(params);
      setLeads(res.data.data);
    } catch { toast.error('Failed to load leads'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Leads</h1>
      <div className="flex gap-2 mb-4">
        {['all', 'NEW', 'QUALIFYING', 'QUALIFIED', 'NEGOTIATION', 'WON', 'LOST'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s === 'all' ? 'All' : s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>
      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : leads.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Target size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No leads yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Source</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-500">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leads.map(lead => (
                <tr key={lead._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{lead.title}</td>
                  <td className="px-4 py-3 text-gray-500">{typeof lead.customer === 'object' ? lead.customer?.name : 'Unknown'}</td>
                  <td className="px-4 py-3 text-gray-500">{lead.source}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[lead.status] || 'bg-gray-100'}`}>{lead.status?.replace(/_/g, ' ')}</span></td>
                  <td className="px-4 py-3 text-right font-medium">${lead.value.toLocaleString()} {lead.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
