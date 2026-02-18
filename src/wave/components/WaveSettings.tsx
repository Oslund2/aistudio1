import { useState } from 'react';
import { Settings, Key, Eye, EyeOff, Check, ExternalLink, Sparkles } from 'lucide-react';
import { getStoredApiKey, setStoredApiKey } from '../aiService';

interface WaveSettingsProps {
  onClose: () => void;
}

export function WaveSettings({ onClose }: WaveSettingsProps) {
  const [apiKey, setApiKey] = useState(getStoredApiKey());
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setStoredApiKey(apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100">
          <div className="w-9 h-9 rounded-xl bg-[#0f1f3d] flex items-center justify-center">
            <Settings size={16} className="text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">Wave Settings</h2>
            <p className="text-xs text-gray-500">Configure AI enhancement and preferences</p>
          </div>
          <button
            onClick={onClose}
            className="ml-auto text-gray-400 hover:text-gray-600 text-lg font-light"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* AI Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-violet-600" />
              <h3 className="text-sm font-semibold text-gray-800">AI Enhancement</h3>
            </div>

            <div className="p-4 bg-violet-50 rounded-xl border border-violet-100 text-xs text-violet-700 space-y-2">
              <p>The <strong>Enhance with AI</strong> feature uses the Claude API to improve your initiative fields. You need an Anthropic API key to use this feature.</p>
              <a
                href="https://console.anthropic.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 font-medium hover:underline"
              >
                Get your API key at console.anthropic.com
                <ExternalLink size={10} />
              </a>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
                <Key size={11} />
                Anthropic API Key
              </label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-ant-api03-…"
                  className="w-full px-3 py-2.5 pr-10 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent font-mono placeholder:text-gray-400 placeholder:font-sans"
                />
                <button
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {show ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {apiKey && (
                <p className="text-[10px] text-gray-400">
                  Key stored locally in your browser. Never sent to any server except Anthropic's API.
                </p>
              )}
            </div>
          </div>

          {/* About */}
          <div className="pt-4 border-t border-gray-100">
            <div className="text-xs text-gray-400 space-y-1">
              <p><span className="font-medium text-gray-500">Wave</span> · Transformation Management Platform</p>
              <p>Inspired by McKinsey Wave · Enhanced with AI</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              saved
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-[#0f1f3d] text-white hover:bg-blue-900'
            }`}
          >
            {saved ? <Check size={13} /> : <Key size={13} />}
            {saved ? 'Saved!' : 'Save API Key'}
          </button>
        </div>
      </div>
    </div>
  );
}
