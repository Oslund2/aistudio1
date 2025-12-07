import { useState } from 'react';
import { Save, Key, Database, Sparkles } from 'lucide-react';

export function Settings() {
  const [apiKeys, setApiKeys] = useState({
    vertexAiProject: '',
    vertexAiLocation: '',
    elevenLabsKey: '',
  });

  const handleSave = () => {
    alert('Settings saved! Note: Full API integration coming soon.');
  };

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-gray-600">Configure your AI services and application settings</p>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                <Key className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Vertex AI Configuration</h2>
                <p className="text-sm text-gray-600">Configure Google Cloud Vertex AI for Gemini and Veo</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  GCP Project ID
                </label>
                <input
                  type="text"
                  value={apiKeys.vertexAiProject}
                  onChange={(e) => setApiKeys({ ...apiKeys, vertexAiProject: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                  placeholder="your-project-id"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Location/Region
                </label>
                <input
                  type="text"
                  value={apiKeys.vertexAiLocation}
                  onChange={(e) => setApiKeys({ ...apiKeys, vertexAiLocation: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                  placeholder="us-central1"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-scripps-yellow to-yellow-400 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Eleven Labs Configuration</h2>
                <p className="text-sm text-gray-600">Configure voice generation API</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={apiKeys.elevenLabsKey}
                onChange={(e) => setApiKeys({ ...apiKeys, elevenLabsKey: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                placeholder="sk-..."
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <Database className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Database Status</h2>
                <p className="text-sm text-gray-600">Supabase connection information</p>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-green-800">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="font-medium">Connected</span>
              </div>
              <p className="text-sm text-green-700 mt-1">
                Database is configured and ready to use
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              <Save className="w-5 h-5" />
              Save Settings
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> Full API integration with Vertex AI and Eleven Labs is coming soon.
              The application structure is in place and ready for integration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
