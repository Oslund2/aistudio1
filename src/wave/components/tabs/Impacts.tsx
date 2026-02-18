import { Plus, Trash2, TrendingUp } from 'lucide-react';
import { Initiative, Impact, ImpactType, BaselineMeasure } from '../../types';
import { IMPACT_TYPE_OPTIONS, BASELINE_MEASURE_OPTIONS } from '../../sampleData';

interface ImpactsProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

function ImpactCard({
  impact,
  onUpdate,
  onDelete,
}: {
  impact: Impact;
  onUpdate: (updates: Partial<Impact>) => void;
  onDelete: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <input
          value={impact.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Impact title…"
          className="flex-1 text-sm font-semibold text-gray-800 border-0 border-b border-transparent hover:border-gray-200 focus:border-blue-500 focus:outline-none bg-transparent transition-all pb-0.5"
        />
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Type</label>
          <select
            value={impact.type}
            onChange={(e) => onUpdate({ type: e.target.value as ImpactType })}
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 appearance-none cursor-pointer"
          >
            {IMPACT_TYPE_OPTIONS.map((o) => (
              <option key={o} value={o}>{o || '(not set)'}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Value</label>
          <input
            type="text"
            value={impact.value}
            onChange={(e) => onUpdate({ value: e.target.value })}
            placeholder="e.g. 4,500"
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-400"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Measure</label>
          <select
            value={impact.measure}
            onChange={(e) => onUpdate({ measure: e.target.value as BaselineMeasure })}
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 appearance-none cursor-pointer"
          >
            {BASELINE_MEASURE_OPTIONS.map((o) => (
              <option key={o} value={o}>{o || '(not set)'}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Description</label>
        <textarea
          value={impact.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="Describe this impact…"
          rows={2}
          className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-400 resize-none"
        />
      </div>
    </div>
  );
}

export function Impacts({ initiative, onChange }: ImpactsProps) {
  const addImpact = () => {
    const newImpact: Impact = {
      id: Math.random().toString(36).slice(2, 10),
      title: 'New Impact',
      type: '',
      value: '',
      measure: '',
      description: '',
    };
    onChange({ impacts: [...initiative.impacts, newImpact] });
  };

  const updateImpact = (id: string, updates: Partial<Impact>) => {
    onChange({
      impacts: initiative.impacts.map((imp) =>
        imp.id === id ? { ...imp, ...updates } : imp
      ),
    });
  };

  const deleteImpact = (id: string) => {
    onChange({ impacts: initiative.impacts.filter((imp) => imp.id !== id) });
  };

  // Summary
  const totalValue = initiative.impacts.reduce((sum, imp) => {
    const v = parseFloat(imp.value?.replace(/,/g, '') || '0');
    return sum + v;
  }, 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Summary */}
      {initiative.impacts.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <TrendingUp size={20} className="text-emerald-600" />
            </div>
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wider">Total Identified Impacts</div>
              <div className="text-2xl font-bold text-gray-900">{initiative.impacts.length} impacts</div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-xs text-gray-500 uppercase tracking-wider">Combined Value</div>
              <div className="text-2xl font-bold text-emerald-600">{totalValue.toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}

      {/* Impact Cards */}
      {initiative.impacts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <TrendingUp size={28} className="text-gray-300" />
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">No impacts added yet</h3>
          <p className="text-xs text-gray-400 mb-6">Quantify the value this initiative will deliver</p>
          <button
            onClick={addImpact}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={14} />
            ADD IMPACT
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {initiative.impacts.map((impact) => (
              <ImpactCard
                key={impact.id}
                impact={impact}
                onUpdate={(updates) => updateImpact(impact.id, updates)}
                onDelete={() => deleteImpact(impact.id)}
              />
            ))}
          </div>
          <button
            onClick={addImpact}
            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm font-medium text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
          >
            <Plus size={16} />
            Add Another Impact
          </button>
        </>
      )}
    </div>
  );
}
