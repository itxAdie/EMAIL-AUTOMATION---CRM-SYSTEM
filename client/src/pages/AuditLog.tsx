import { useState, useEffect } from 'react';
import { auditLogApi } from '../services/api';
import type { AuditLog } from '../services/types';
import { ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async (p: number) => {
    setLoading(true);
    try {
      const res = await auditLogApi.list({ page: String(p), limit: '50' });
      setLogs(res.data.data);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch { toast.error('Failed to load audit logs'); }
    setLoading(false);
  };

  useEffect(() => { load(page); }, [page]);

  const actionColor = (action: string) => {
    if (action.includes('CREATED')) return 'text-green-600';
    if (action.includes('UPDATED') || action.includes('MODIFIED')) return 'text-blue-600';
    if (action.includes('APPROVED')) return 'text-emerald-600';
    if (action.includes('REJECTED')) return 'text-red-600';
    if (action.includes('ESCALATED')) return 'text-orange-600';
    return 'text-gray-600';
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Audit Log</h1>
      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : logs.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <ClipboardList size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No audit logs yet</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Timestamp</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Action</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Entity</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Source</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map(log => (
                  <tr key={log._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className={`px-4 py-3 font-medium text-xs ${actionColor(log.action)}`}>{log.action.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{log.entityType}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${log.isAIGenerated ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                        {log.isAIGenerated ? 'AI' : 'Human'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 max-w-xs truncate">
                      {log.newValue ? Object.entries(log.newValue).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(' | ') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-4">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1 rounded bg-gray-100 text-sm disabled:opacity-50">Prev</button>
              <span className="px-3 py-1 text-sm text-gray-500">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="px-3 py-1 rounded bg-gray-100 text-sm disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
