import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Mail, Users, Target, Briefcase,
  Wrench, FileText, CheckCircle, Clock, FileInput,
  BookOpen, ClipboardList, Settings, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inbox', icon: Mail, label: 'Inbox' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/leads', icon: Target, label: 'Leads' },
  { to: '/opportunities', icon: Briefcase, label: 'Opportunities' },
  { to: '/technical-cases', icon: Wrench, label: 'Technical Cases' },
  { to: '/quotations', icon: FileText, label: 'Quotations' },
  { to: '/approvals', icon: CheckCircle, label: 'Approvals' },
  { to: '/follow-ups', icon: Clock, label: 'Follow-Ups' },
  { to: '/tenders', icon: FileInput, label: 'Tenders' },
  { to: '/knowledge-base', icon: BookOpen, label: 'Knowledge Base' },
  { to: '/audit-log', icon: ClipboardList, label: 'Audit Log' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className={`${collapsed ? 'w-16' : 'w-60'} bg-slate-900 text-white flex flex-col transition-all duration-200`}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-4 border-b border-slate-700`}>
          {!collapsed && <span className="text-sm font-bold tracking-wide">CRM SYSTEM</span>}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-400 hover:text-white p-1"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`
              }
            >
              <Icon size={18} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
