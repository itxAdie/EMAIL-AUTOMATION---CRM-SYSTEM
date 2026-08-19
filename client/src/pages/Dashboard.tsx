import { useEffect, useState } from 'react';
import { dashboardApi } from '../services/api';
import type { DashboardData } from '../services/types';
import {
  Mail, Users, Briefcase, Target, FileText,
  CheckCircle, Clock, AlertTriangle, Wrench,
  Activity, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.get().then(res => {
      setData(res.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12 text-gray-500">Loading dashboard...</div>;
  if (!data) return <div className="text-center py-12 text-gray-500">Failed to load dashboard</div>;

  const statCards = [
    { label: 'New Emails', value: data.emails.new, icon: Mail, color: 'bg-blue-500' },
    { label: 'AI Processed', value: data.emails.aiProcessed, icon: Activity, color: 'bg-purple-500' },
    { label: 'Waiting for Human', value: data.emails.waitingHuman, icon: Clock, color: 'bg-amber-500' },
    { label: 'Open Technical Cases', value: data.technicalCases.open, icon: Wrench, color: 'bg-red-500' },
    { label: 'New Leads', value: data.sales.newLeads, icon: Target, color: 'bg-green-500' },
    { label: 'Active Opportunities', value: data.sales.activeOpportunities, icon: Briefcase, color: 'bg-indigo-500' },
    { label: 'Pending Quotations', value: data.quotations.pending, icon: FileText, color: 'bg-cyan-500' },
    { label: 'Pending Approvals', value: data.approvals.pending, icon: CheckCircle, color: 'bg-orange-500' },
    { label: 'Follow-Ups Due', value: data.followUps.due, icon: Clock, color: 'bg-teal-500' },
    { label: 'Overdue Follow-Ups', value: data.followUps.overdue, icon: AlertTriangle, color: 'bg-red-600' },
    { label: 'Tender Deadlines', value: data.tenders.upcoming, icon: FileText, color: 'bg-violet-500' },
    { label: 'Total Customers', value: data.crm.totalCustomers, icon: Users, color: 'bg-slate-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
              </div>
              <div className={`${color} p-3 rounded-lg`}>
                <Icon size={20} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
          {data.recentActivity.length === 0 ? (
            <p className="text-gray-400 text-sm">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {data.recentActivity.map((log) => (
                <div key={log._id} className="flex items-start gap-3 text-sm">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${log.isAIGenerated ? 'bg-purple-500' : 'bg-blue-500'}`} />
                  <div>
                    <span className="font-medium">{log.action.replace(/_/g, ' ')}</span>
                    <span className="text-gray-400 ml-2">{log.entityType}</span>
                    <p className="text-gray-400 text-xs">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h2 className="text-lg font-semibold mb-4">Recent AI Activity</h2>
          {data.recentAIActivity.length === 0 ? (
            <p className="text-gray-400 text-sm">No AI activity yet</p>
          ) : (
            <div className="space-y-3">
              {data.recentAIActivity.map((log) => (
                <div key={log._id} className="flex items-start gap-3 text-sm">
                  <div className="mt-1 w-2 h-2 rounded-full flex-shrink-0 bg-purple-500" />
                  <div>
                    <span className="font-medium">{log.action.replace(/_/g, ' ')}</span>
                    <span className="text-gray-400 ml-2">{log.entityType}</span>
                    {log.newValue && (
                      <p className="text-gray-500 text-xs mt-0.5">
                        {Object.entries(log.newValue).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                      </p>
                    )}
                    <p className="text-gray-400 text-xs">{new Date(log.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
