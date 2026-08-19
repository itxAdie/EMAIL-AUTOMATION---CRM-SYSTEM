import { useState, useEffect } from 'react';
import { followUpApi } from '../services/api';
import type { FollowUp } from '../services/types';
import { Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  PENDING: 'bg-blue-100 text-blue-800', COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-100 text-gray-600', OVERDUE: 'bg-red-100 text-red-800',
};

export default function FollowUps() {
  const [items, setItems] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        followUpApi.list(),
        followUpApi.stats(),
      ]);
      setItems(listRes.data.data);
      setStats(statsRes.data.data);
    } catch { toast.error('Failed to load follow-ups'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleComplete = async (id: string) => {
    try {
      await followUpApi.complete(id);
      toast.success('Follow-up completed');
      load();
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Follow-Ups</h1>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
            <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
            <p className="text-xs text-gray-500">Overdue</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
            <p className="text-2xl font-bold text-amber-600">{stats.dueToday}</p>
            <p className="text-xs text-gray-500">Due Today</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.dueThisWeek}</p>
            <p className="text-xs text-gray-500">Due This Week</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
            <p className="text-2xl font-bold text-gray-600">{stats.pending}</p>
            <p className="text-xs text-gray-500">Pending</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            <p className="text-xs text-gray-500">Completed</p>
          </div>
        </div>
      )}

      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Clock size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No follow-ups</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(f => (
            <div key={f._id} className={`bg-white rounded-lg border p-4 flex items-center justify-between ${
              f.status === 'OVERDUE' || (f.status === 'PENDING' && new Date(f.dueDate) < new Date()) ? 'border-red-200 bg-red-50' : 'border-gray-200'
            }`}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[f.status] || 'bg-gray-100'}`}>{f.status}</span>
                  <span className="text-xs text-gray-400">{f.type?.replace(/_/g, ' ')}</span>
                  {f.status === 'PENDING' && new Date(f.dueDate) < new Date() && (
                    <AlertTriangle size={14} className="text-red-500" />
                  )}
                </div>
                <p className="font-semibold text-sm">{f.title}</p>
                <p className="text-xs text-gray-400">Due: {new Date(f.dueDate).toLocaleDateString()} | Priority: {f.priority}</p>
              </div>
              {f.status === 'PENDING' && (
                <button onClick={() => handleComplete(f._id)}
                  className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-200 flex items-center gap-1">
                  <CheckCircle size={14} /> Complete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
