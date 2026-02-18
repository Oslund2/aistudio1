import { useState, useCallback, useEffect } from 'react';
import { Settings, TrendingUp, AlertTriangle, CheckCircle2, BarChart3, Plus } from 'lucide-react';
import { Initiative } from './types';
import { SAMPLE_INITIATIVES, createNewInitiative } from './sampleData';
import { Sidebar } from './components/Sidebar';
import { InitiativeDetail } from './components/InitiativeDetail';
import { WaveSettings } from './components/WaveSettings';
import { getStoredApiKey } from './aiService';

const STORAGE_KEY = 'wave_initiatives';

function loadInitiatives(): Initiative[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return SAMPLE_INITIATIVES;
}

function saveInitiatives(initiatives: Initiative[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initiatives));
  } catch {}
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({
  initiatives,
  onSelect,
  onNew,
}: {
  initiatives: Initiative[];
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  const byStatus = {
    'On track': initiatives.filter((i) => i.weeklyStatus === 'On track').length,
    'Some issues': initiatives.filter((i) => i.weeklyStatus === 'Some issues').length,
    'Leadership attention': initiatives.filter((i) => i.weeklyStatus === 'Leadership attention').length,
    'On hold': initiatives.filter((i) => ['On hold', 'Cancelled'].includes(i.weeklyStatus)).length,
  };

  const byStage: Record<string, number> = {};
  for (const i of initiatives) {
    byStage[i.stage] = (byStage[i.stage] || 0) + 1;
  }

  const totalBenefits = initiatives.reduce(
    (sum, i) => sum + parseFloat(i.netRecurringBenefitsIdeation?.replace(/,/g, '') || '0'),
    0
  );

  const hasApiKey = !!getStoredApiKey();

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Transformation Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              {initiatives.length} active initiatives · AI-enhanced
            </p>
          </div>
          <button
            onClick={onNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0f1f3d] text-white text-sm font-medium rounded-xl hover:bg-blue-900 transition-colors"
          >
            <Plus size={14} />
            New Initiative
          </button>
        </div>

        {/* AI Key Banner */}
        {!hasApiKey && (
          <div className="flex items-center gap-3 p-4 bg-violet-50 border border-violet-100 rounded-xl">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
              <TrendingUp size={14} className="text-violet-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-violet-800">Enable AI Enhancement</p>
              <p className="text-xs text-violet-600">Add your Anthropic API key in Settings to unlock AI-powered field enhancement</p>
            </div>
            <span className="text-xs text-violet-500 bg-violet-100 px-3 py-1 rounded-full font-medium">Optional</span>
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
            <div className="text-3xl font-bold text-gray-900 mb-1">{byStatus['On track']}</div>
            <div className="flex items-center justify-center gap-1 text-xs text-emerald-600 font-medium">
              <CheckCircle2 size={12} />
              On Track
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
            <div className="text-3xl font-bold text-gray-900 mb-1">{byStatus['Some issues']}</div>
            <div className="flex items-center justify-center gap-1 text-xs text-amber-600 font-medium">
              <AlertTriangle size={12} />
              Some Issues
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
            <div className="text-3xl font-bold text-gray-900 mb-1">{byStatus['Leadership attention']}</div>
            <div className="flex items-center justify-center gap-1 text-xs text-red-600 font-medium">
              <AlertTriangle size={12} />
              Needs Attention
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
            <div className="text-3xl font-bold text-emerald-600 mb-1">
              ${totalBenefits > 1000 ? (totalBenefits / 1000).toFixed(1) + 'M' : totalBenefits.toFixed(0) + 'k'}
            </div>
            <div className="flex items-center justify-center gap-1 text-xs text-gray-500 font-medium">
              <BarChart3 size={12} />
              Total Benefits
            </div>
          </div>
        </div>

        {/* Stage breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-sm font-semibold text-gray-800 mb-4">Initiatives by Stage</h2>
          <div className="space-y-2">
            {['L0 (Idea)', 'L1 (Identified)', 'L2 (Validated)', 'L3 (Planned)', 'L4 (Executed)', 'L5 (Realised)'].map((stage) => {
              const count = byStage[stage] || 0;
              const pct = initiatives.length > 0 ? (count / initiatives.length) * 100 : 0;
              const colors: Record<string, string> = {
                'L0 (Idea)': 'bg-gray-300',
                'L1 (Identified)': 'bg-sky-400',
                'L2 (Validated)': 'bg-blue-500',
                'L3 (Planned)': 'bg-indigo-500',
                'L4 (Executed)': 'bg-violet-500',
                'L5 (Realised)': 'bg-emerald-500',
              };
              return (
                <div key={stage} className="flex items-center gap-3">
                  <div className="w-28 text-xs text-gray-500 shrink-0">{stage}</div>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${colors[stage] || 'bg-gray-400'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="w-6 text-xs font-bold text-gray-700 shrink-0 text-right">{count}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Initiative Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-800">All Initiatives</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {initiatives.map((init) => {
              const statusColors: Record<string, string> = {
                'On track': 'text-emerald-600 bg-emerald-50',
                'Some issues': 'text-amber-600 bg-amber-50',
                'Leadership attention': 'text-red-600 bg-red-50',
                'On hold': 'text-gray-500 bg-gray-50',
                'Cancelled': 'text-gray-400 bg-gray-50',
              };
              const stageColors: Record<string, string> = {
                'L0 (Idea)': 'text-gray-500',
                'L1 (Identified)': 'text-sky-600',
                'L2 (Validated)': 'text-blue-600',
                'L3 (Planned)': 'text-indigo-600',
                'L4 (Executed)': 'text-violet-600',
                'L5 (Realised)': 'text-emerald-600',
              };
              return (
                <button
                  key={init.id}
                  onClick={() => onSelect(init.id)}
                  className="w-full px-6 py-4 hover:bg-gray-50 transition-colors text-left group"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-gray-900 group-hover:text-blue-700 transition-colors truncate">
                          {init.name}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 truncate">{init.accountableWorkstream || 'No workstream'}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${stageColors[init.stage] || 'text-gray-500'}`}>
                        {init.stage}
                      </span>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[init.weeklyStatus] || 'bg-gray-50 text-gray-500'}`}>
                        {init.weeklyStatus}
                      </span>
                      {init.netRecurringBenefitsIdeation && (
                        <span className="text-xs text-gray-500 font-mono">
                          ${init.netRecurringBenefitsIdeation}k
                        </span>
                      )}
                      {init.l4LatestEstimatedDate && (
                        <span className="text-xs text-gray-400">
                          L4: {init.l4LatestEstimatedDate}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export function WaveApp() {
  const [initiatives, setInitiatives] = useState<Initiative[]>(loadInitiatives);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    saveInitiatives(initiatives);
  }, [initiatives]);

  const selectedInitiative = initiatives.find((i) => i.id === selectedId) || null;

  const handleChange = useCallback(
    (updates: Partial<Initiative>) => {
      if (!selectedId) return;
      setInitiatives((prev) =>
        prev.map((i) =>
          i.id === selectedId ? { ...i, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : i
        )
      );
    },
    [selectedId]
  );

  const handleNew = useCallback(() => {
    const init = createNewInitiative();
    setInitiatives((prev) => [init, ...prev]);
    setSelectedId(init.id);
  }, []);

  const handleDelete = useCallback(() => {
    if (!selectedId) return;
    setInitiatives((prev) => prev.filter((i) => i.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
      {/* Sidebar */}
      <Sidebar
        initiatives={initiatives}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onNew={handleNew}
      />

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="bg-white border-b border-gray-100 px-4 py-2.5 flex items-center justify-end gap-2 shrink-0">
          <button
            onClick={() => setSelectedId(null)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
              selectedId === null
                ? 'bg-gray-100 text-gray-700'
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            title="Settings"
          >
            <Settings size={16} />
          </button>
        </div>

        {/* Content */}
        {selectedInitiative ? (
          <InitiativeDetail
            initiative={selectedInitiative}
            onChange={handleChange}
            onDelete={handleDelete}
            onBack={() => setSelectedId(null)}
          />
        ) : (
          <Dashboard
            initiatives={initiatives}
            onSelect={setSelectedId}
            onNew={handleNew}
          />
        )}
      </div>

      {/* Settings Modal */}
      {showSettings && <WaveSettings onClose={() => setShowSettings(false)} />}
    </div>
  );
}
