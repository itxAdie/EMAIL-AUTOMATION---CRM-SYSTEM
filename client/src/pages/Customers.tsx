import { useState, useEffect } from 'react';
import { customerApi } from '../services/api';
import type { Customer } from '../services/types';
import { Users, Plus, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', customerType: 'commercial' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await customerApi.list();
      setCustomers(res.data.data);
    } catch { toast.error('Failed to load customers'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    try {
      await customerApi.create(form);
      toast.success('Customer created');
      setShowNew(false);
      setForm({ name: '', email: '', phone: '', customerType: 'commercial' });
      load();
    } catch { toast.error('Failed to create customer'); }
  };

  const loadDetail = async (id: string) => {
    try {
      const res = await customerApi.get(id);
      setSelectedCustomer(res.data.data);
    } catch { toast.error('Failed to load customer details'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <button onClick={() => setShowNew(!showNew)} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          + New Customer
        </button>
      </div>

      {showNew && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <h3 className="font-semibold mb-3">New Customer</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 text-sm" />
            <select value={form.customerType} onChange={e => setForm({ ...form, customerType: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
              <option value="residential">Residential</option>
              <option value="government">Government</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="flex gap-2 mt-3">
            <button onClick={handleCreate} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">Create</button>
            <button onClick={() => setShowNew(false)} className="text-gray-500 px-4 py-2 text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="flex gap-6">
        <div className={`${selectedCustomer ? 'w-1/2' : 'w-full'} transition-all`}>
          {loading ? <div className="text-center py-8 text-gray-400">Loading...</div> : customers.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Users size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No customers yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {customers.map(c => (
                <div key={c._id} onClick={() => loadDetail(c._id)}
                  className={`bg-white rounded-lg border p-4 cursor-pointer hover:border-blue-300 transition-colors ${
                    selectedCustomer?._id === c._id ? 'border-blue-500 ring-1 ring-blue-200' : 'border-gray-200'
                  }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.email} | {c.phone}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${c.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                      {c.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedCustomer && (
          <div className="w-1/2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 sticky top-6">
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{selectedCustomer.name}</h3>
                  <p className="text-sm text-gray-400">{selectedCustomer.customerType}</p>
                </div>
                <button onClick={() => setSelectedCustomer(null)} className="text-gray-400 hover:text-gray-600 text-sm">Close</button>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-2 text-sm"><Mail size={14} className="text-gray-400" />{selectedCustomer.email || 'No email'}</div>
                <div className="flex items-center gap-2 text-sm"><Phone size={14} className="text-gray-400" />{selectedCustomer.phone || 'No phone'}</div>

                {selectedCustomer.emails && selectedCustomer.emails.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Email History ({selectedCustomer.emails.length})</h4>
                    <div className="space-y-1">
                      {selectedCustomer.emails.slice(0, 5).map(e => (
                        <div key={e._id} className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                          <span className="font-medium">{e.subject}</span>
                          <span className="text-gray-400 ml-2">{new Date(e.receivedAt).toLocaleDateString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCustomer.technicalCases && selectedCustomer.technicalCases.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Technical Cases ({selectedCustomer.technicalCases.length})</h4>
                    <div className="space-y-1">
                      {selectedCustomer.technicalCases.map(tc => (
                        <div key={tc._id} className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                          <span className="font-medium">{tc.caseNumber}</span> - {tc.title}
                          <span className={`ml-2 px-1 py-0.5 rounded ${tc.status === 'OPEN' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'}`}>{tc.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCustomer.quotations && selectedCustomer.quotations.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Quotations ({selectedCustomer.quotations.length})</h4>
                    <div className="space-y-1">
                      {selectedCustomer.quotations.map(q => (
                        <div key={q._id} className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                          <span className="font-medium">{q.quoteNumber}</span> - {q.title}
                          <span className="ml-2 font-semibold">${q.total.toLocaleString()}</span>
                        </div>
                      ))}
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
