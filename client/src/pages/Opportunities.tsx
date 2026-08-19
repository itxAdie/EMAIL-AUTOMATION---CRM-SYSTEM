import { useState, useEffect } from 'react';
import { opportunityApi } from '../services/api';
import type { Opportunity } from '../services/types';
import { Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-800', QUALIFYING: 'bg-yellow-100 text-yellow-800',
  QUALIFIED: 'bg-green-100 text-green-800', QUOTATION_REQUESTED: 'bg-purple-100 text-purple-800',
  QUOTE_SENT: 'bg-cyan-100 text-cyan-800', NEGOTIATION: 'bg-orange-100 text-orange-800',
  WON: 'bg-emerald-100 text-emerald-800', LOST: 'bg-red-100 text-red-800',
};

export default function Opportunities() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    opportunityApi.list().then(res => { setItems(res.data.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load opportunities'); setLoading(false); });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Opportunities</h1>
      {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Briefcase size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">No opportunities yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item._id} className="bg-white rounded-lg border border-gray-200 p-4">
              <h3 className="font-semibold text-sm mb-2">{item.title}</h3>
              <p className="text-xs text-gray-400 mb-3">{item.description?.substring(0, 100) || 'No description'}</p>
              <div className="flex items-center justify-between">
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[item.status] || 'bg-gray-100'}`}>
                  {item.status?.replace(/_/g, ' ')}
                </span>
                <span className="text-sm font-semibold">${item.value.toLocaleString()} {item.currency}</span>
              </div>
              <div className="mt-2 text-xs text-gray-400">
                {item.probability}% probability | {item.products?.length || 0} products
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
