import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './layouts/Layout';
import Dashboard from './pages/Dashboard';
import Inbox from './pages/Inbox';
import Customers from './pages/Customers';
import Leads from './pages/Leads';
import Opportunities from './pages/Opportunities';
import TechnicalCases from './pages/TechnicalCases';
import Quotations from './pages/Quotations';
import Approvals from './pages/Approvals';
import FollowUps from './pages/FollowUps';
import Tenders from './pages/Tenders';
import KnowledgeBase from './pages/KnowledgeBase';
import AuditLogPage from './pages/AuditLog';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/technical-cases" element={<TechnicalCases />} />
          <Route path="/quotations" element={<Quotations />} />
          <Route path="/approvals" element={<Approvals />} />
          <Route path="/follow-ups" element={<FollowUps />} />
          <Route path="/tenders" element={<Tenders />} />
          <Route path="/knowledge-base" element={<KnowledgeBase />} />
          <Route path="/audit-log" element={<AuditLogPage />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
