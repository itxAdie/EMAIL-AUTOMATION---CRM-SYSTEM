import { useState, useEffect } from 'react';
import { tenderApi } from '../services/api';
import type { Tender } from '../services/types';
import { FileInput } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  IDENTIFIED: 'bg-blue-100 text-blue-800', REVIEWING: 'bg-yellow-100 text-yellow-800',
  PREPARING: 'bg-purple-100 text-purple-800', SUBMITTED: 'bg-indigo-100 text-indigo-800',
  WON: 'bg-emerald-100 text-emerald-800', LOST: 'bg-red-100 text-red-800', EXPIRED: 'bg-gray-200 text-gray-500',
};

export default function Tenders() {
  const [items, setItems] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tenderApi.list().then(res => { setItems(res.data.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load tenders'); setLoading(false); });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tenders / RFQ / RFP</h1>
      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FileInput size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No tenders tracked yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(t => (
            <div key={t._id} className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-gray-400">{t.tenderNumber}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[t.status] || 'bg-gray-100'}`}>{t.status}</span>
                  </div>
                  <p className="font-semibold text-sm">{t.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{t.summary || t.description?.substring(0, 150)}</p>
                </div>
                <div className="text-right text-xs text-gray-400 ml-4 flex-shrink-0">
                  {t.deadline && (
                    <p className={new Date(t.deadline) < new Date() ? 'text-red-600 font-bold' : ''}>
                      Deadline: {new Date(t.deadline).toLocaleDateString()}
                    </p>
                  )}
                  {t.estimatedValue > 0 && <p className="font-semibold text-gray-700 mt-1">${t.estimatedValue.toLocaleString()} {t.currency}</p>}
                  <p className="mt-1">{t.products?.length || 0} products | {t.services?.length || 0} services</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
