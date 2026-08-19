import { useState, useEffect } from 'react';
import { technicalCaseApi } from '../services/api';
import type { TechnicalCase } from '../services/types';
import { Wrench } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  OPEN: 'bg-blue-100 text-blue-800', DIAGNOSING: 'bg-purple-100 text-purple-800',
  AWAITING_INFO: 'bg-yellow-100 text-yellow-800', IN_PROGRESS: 'bg-indigo-100 text-indigo-800',
  WAITING_PARTS: 'bg-orange-100 text-orange-800', SITE_VISIT_REQUIRED: 'bg-red-100 text-red-800',
  RESOLVED: 'bg-green-100 text-green-800', CLOSED: 'bg-gray-100 text-gray-600', ESCALATED: 'bg-red-600 text-white',
};
const priorityColors: Record<string, string> = {
  LOW: 'text-gray-500', MEDIUM: 'text-blue-600', HIGH: 'text-orange-600', CRITICAL: 'text-red-600 font-bold',
};

export default function TechnicalCases() {
  const [cases, setCases] = useState<TechnicalCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== 'all') params.status = filter;
      const res = await technicalCaseApi.list(params);
      setCases(res.data.data);
    } catch { toast.error('Failed to load cases'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Technical Cases</h1>
      <div className="flex gap-2 mb-4">
        {['all', 'OPEN', 'DIAGNOSING', 'IN_PROGRESS', 'SITE_VISIT_REQUIRED', 'RESOLVED', 'ESCALATED'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s === 'all' ? 'All' : s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>
      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : cases.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Wrench size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No technical cases</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cases.map(c => (
            <div key={c._id} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-gray-400">{c.caseNumber}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[c.status] || 'bg-gray-100'}`}>
                      {c.status?.replace(/_/g, ' ')}
                    </span>
                    <span className={`text-xs ${priorityColors[c.priority] || ''}`}>{c.priority}</span>
                  </div>
                  <p className="font-semibold text-sm">{c.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{c.problemCategory}</p>
                </div>
                <div className="text-right text-xs text-gray-400">
                  {c.siteVisitRecommended && <span className="text-orange-600 block">Site Visit Recommended</span>}
                  {c.technicianInterventionRequired && <span className="text-red-600 block">Technician Required</span>}
                  <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
