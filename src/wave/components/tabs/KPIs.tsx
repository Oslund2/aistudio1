
import { Plus, Trash2, BarChart3 } from 'lucide-react';
import { Initiative, KPI, BaselineMeasure } from '../../types';
import { BASELINE_MEASURE_OPTIONS } from '../../sampleData';

interface KPIsProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

function KPICard({
  kpi,
  onUpdate,
  onDelete,
}: {
  kpi: KPI;
  onUpdate: (u: Partial<KPI>) => void;
  onDelete: () => void;
}) {
  const baseline = parseFloat(kpi.baseline || '0');
  const target = parseFloat(kpi.target || '0');
  const current = parseFloat(kpi.current || '0');

  const progress =
    target !== baseline
      ? Math.min(100, Math.max(0, ((current - baseline) / (target - baseline)) * 100))
      : 0;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <input
          value={kpi.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          placeholder="KPI name…"
          className="flex-1 text-sm font-semibold text-gray-800 border-0 border-b border-transparent hover:border-gray-200 focus:border-blue-500 focus:outline-none bg-transparent transition-all"
        />
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Progress bar */}
      {kpi.baseline && kpi.target && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] text-gray-500">
            <span>Baseline: {kpi.baseline}{kpi.measure}</span>
            <span className={`font-semibold ${progress >= 100 ? 'text-emerald-600' : progress > 50 ? 'text-blue-600' : 'text-amber-600'}`}>
              Current: {kpi.current || '—'}{kpi.measure}
            </span>
            <span>Target: {kpi.target}{kpi.measure}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                progress >= 100 ? 'bg-emerald-500' : progress > 50 ? 'bg-blue-500' : 'bg-amber-400'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-right text-[10px] font-semibold text-gray-500">{progress.toFixed(0)}% to target</div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Baseline</label>
          <input
            type="text"
            value={kpi.baseline}
            onChange={(e) => onUpdate({ baseline: e.target.value })}
            placeholder="0"
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-400"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Target</label>
          <input
            type="text"
            value={kpi.target}
            onChange={(e) => onUpdate({ target: e.target.value })}
            placeholder="100"
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-400"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Current</label>
          <input
            type="text"
            value={kpi.current}
            onChange={(e) => onUpdate({ current: e.target.value })}
            placeholder="—"
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-400"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Unit</label>
          <select
            value={kpi.measure}
            onChange={(e) => onUpdate({ measure: e.target.value as BaselineMeasure })}
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 appearance-none cursor-pointer"
          >
            {BASELINE_MEASURE_OPTIONS.map((o) => (
              <option key={o} value={o}>{o || '—'}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Description</label>
        <textarea
          value={kpi.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="What does this KPI measure and why is it important?…"
          rows={2}
          className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-400 resize-none"
        />
      </div>
    </div>
  );
}

export function KPIs({ initiative, onChange }: KPIsProps) {
  const addKPI = () => {
    const kpi: KPI = {
      id: Math.random().toString(36).slice(2, 10),
      name: 'New KPI',
      baseline: '',
      target: '',
      current: '',
      measure: '',
      description: '',
    };
    onChange({ kpis: [...initiative.kpis, kpi] });
  };

  const updateKPI = (id: string, updates: Partial<KPI>) => {
    onChange({ kpis: initiative.kpis.map((k) => (k.id === id ? { ...k, ...updates } : k)) });
  };

  const deleteKPI = (id: string) => {
    onChange({ kpis: initiative.kpis.filter((k) => k.id !== id) });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {initiative.kpis.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <BarChart3 size={28} className="text-gray-300" />
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">No KPIs defined yet</h3>
          <p className="text-xs text-gray-400 mb-6">Add KPIs to track the performance of this initiative</p>
          <button
            onClick={addKPI}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={14} />
            ADD KPI
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {initiative.kpis.map((kpi) => (
              <KPICard
                key={kpi.id}
                kpi={kpi}
                onUpdate={(u) => updateKPI(kpi.id, u)}
                onDelete={() => deleteKPI(kpi.id)}
              />
            ))}
          </div>
          <button
            onClick={addKPI}
            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm font-medium text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
          >
            <Plus size={16} />
            Add Another KPI
          </button>
        </>
      )}
    </div>
  );
}
