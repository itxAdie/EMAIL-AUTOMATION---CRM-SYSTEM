import { Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <SettingsIcon size={24} className="text-gray-400" />
          <h2 className="text-lg font-semibold">System Settings</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">AI Configuration</h3>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-500">
              <p>OpenAI model: Configured via environment variable</p>
              <p>API key: Set in server environment (not exposed to frontend)</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Database</h3>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-500">
              <p>MongoDB: Configured via environment variable</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Email Integration</h3>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-500">
              <p>Manual email entry is currently active.</p>
              <p className="text-xs text-gray-400 mt-1">Microsoft 365 / Gmail integration coming in future release.</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Approval Workflow</h3>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-500">
              <p>All quotations, pricing, and contractual actions require human approval.</p>
              <p className="text-xs text-green-600 mt-1">This safety rule cannot be disabled.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
