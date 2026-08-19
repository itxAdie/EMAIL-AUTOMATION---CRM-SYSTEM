import { useState, useEffect } from 'react';
import { approvalApi } from '../services/api';
import type { ApprovalRequest } from '../services/types';
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800', APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800', MODIFICATION_REQUESTED: 'bg-orange-100 text-orange-800',
};

export default function Approvals() {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('PENDING');

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter !== 'all') params.status = filter;
      const res = await approvalApi.list(params);
      setApprovals(res.data.data);
    } catch { toast.error('Failed to load approvals'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const handleApprove = async (id: string) => {
    try {
      await approvalApi.approve(id, 'Approved');
      toast.success('Approved');
      load();
    } catch { toast.error('Failed to approve'); }
  };

  const handleReject = async (id: string) => {
    const reason = prompt('Rejection reason:');
    if (reason === null) return;
    try {
      await approvalApi.reject(id, reason || 'No reason');
      toast.success('Rejected');
      load();
    } catch { toast.error('Failed to reject'); }
  };

  const handleRequestChanges = async (id: string) => {
    const mods = prompt('Requested modifications:');
    if (mods === null) return;
    try {
      await approvalApi.requestChanges(id, mods || '');
      toast.success('Modification requested');
      load();
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Approvals</h1>
      <div className="flex gap-2 mb-4">
        {['PENDING', 'all', 'APPROVED', 'REJECTED', 'MODIFICATION_REQUESTED'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s === 'all' ? 'All' : s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>
      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : approvals.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <CheckCircle size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">{filter === 'PENDING' ? 'No pending approvals' : 'No approvals found'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {approvals.map(a => (
            <div key={a._id} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{a.type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[a.status] || 'bg-gray-100'}`}>{a.status?.replace(/_/g, ' ')}</span>
                    <span className="text-xs text-gray-400">{a.priority}</span>
                  </div>
                  <h3 className="font-semibold text-sm">{a.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{a.description}</p>
                  {a.comments && <p className="text-xs text-gray-500 mt-1 italic">"{a.comments}"</p>}
                  {a.rejectionReason && <p className="text-xs text-red-500 mt-1">Rejection: {a.rejectionReason}</p>}
                </div>
                {a.status === 'PENDING' && (
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => handleApprove(a._id)} className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700 flex items-center gap-1">
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button onClick={() => handleRequestChanges(a._id)} className="bg-orange-100 text-orange-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-orange-200 flex items-center gap-1">
                      <MessageSquare size={14} /> Modify
                    </button>
                    <button onClick={() => handleReject(a._id)} className="bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-200 flex items-center gap-1">
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
