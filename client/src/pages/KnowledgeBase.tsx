import { useState, useEffect } from 'react';
import { knowledgeApi } from '../services/api';
import type { KnowledgeDocument } from '../services/types';
import { BookOpen, Plus, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700', REVIEW: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800', ARCHIVED: 'bg-gray-200 text-gray-500',
};

export default function KnowledgeBase() {
  const [docs, setDocs] = useState<KnowledgeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<KnowledgeDocument | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'FAQ', content: '', tags: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await knowledgeApi.list();
      setDocs(res.data.data);
    } catch { toast.error('Failed to load knowledge base'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.title || !form.content) { toast.error('Title and content required'); return; }
    try {
      await knowledgeApi.create({
        title: form.title,
        category: form.category as any,
        content: form.content,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      toast.success('Document created');
      setShowNew(false);
      setForm({ title: '', category: 'FAQ', content: '', tags: '' });
      load();
    } catch { toast.error('Failed to create'); }
  };

  const handleApprove = async (id: string) => {
    try {
      await knowledgeApi.approve(id);
      toast.success('Document approved');
      load();
      if (selected?._id === id) {
        const res = await knowledgeApi.get(id);
        setSelected(res.data.data);
      }
    } catch { toast.error('Failed to approve'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
        <button onClick={() => setShowNew(!showNew)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          + New Document
        </button>
      </div>

      {showNew && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <h3 className="font-semibold mb-3">New Knowledge Document</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option value="FAQ">FAQ</option>
              <option value="TROUBLESHOOTING">Troubleshooting</option>
              <option value="UPS_PRODUCT">UPS Product</option>
              <option value="BATTERY_PRODUCT">Battery Product</option>
              <option value="SERVICE_POLICY">Service Policy</option>
              <option value="WARRANTY">Warranty</option>
              <option value="INSTALLATION">Installation</option>
              <option value="PRICING_RULE">Pricing Rule</option>
              <option value="PROCEDURE">Procedure</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <textarea placeholder="Content" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={8} className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full mt-3" />
          <input placeholder="Tags (comma separated)" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full mt-3" />
          <div className="flex gap-2 mt-3">
            <button onClick={handleCreate} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">Create</button>
            <button onClick={() => setShowNew(false)} className="text-gray-500 px-4 py-2 text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="flex gap-6">
        <div className={`${selected ? 'w-1/2' : 'w-full'} transition-all`}>
          {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : docs.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">Knowledge base is empty</p>
              <p className="text-sm text-gray-400 mt-1">Add approved company information for AI responses</p>
            </div>
          ) : (
            <div className="space-y-2">
              {docs.map(doc => (
                <div key={doc._id} onClick={() => setSelected(doc)}
                  className={`bg-white rounded-lg border p-4 cursor-pointer hover:border-blue-300 transition-colors ${
                    selected?._id === doc._id ? 'border-blue-500 ring-1 ring-blue-200' : 'border-gray-200'
                  }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{doc.title}</p>
                      <p className="text-xs text-gray-400 mt-1">{doc.category} | v{doc.version}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[doc.status] || 'bg-gray-100'}`}>{doc.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selected && (
          <div className="w-1/2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-6">
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{selected.title}</h3>
                  <p className="text-xs text-gray-400">{selected.category} | v{selected.version} | {selected.status}</p>
                </div>
                <div className="flex gap-2">
                  {selected.status !== 'APPROVED' && (
                    <button onClick={() => handleApprove(selected._id)} className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700 flex items-center gap-1">
                      <CheckCircle size={14} /> Approve
                    </button>
                  )}
                  <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-sm">Close</button>
                </div>
              </div>
              <div className="p-4">
                <div className="text-sm text-gray-700 whitespace-pre-wrap">{selected.content}</div>
                {selected.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1">
                    {selected.tags.map((tag, i) => (
                      <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{tag}</span>
                    ))}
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
