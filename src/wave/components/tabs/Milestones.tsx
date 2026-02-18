import React from 'react';
import { Plus, Trash2, Flag, CheckCircle2, Circle, Clock, AlertTriangle } from 'lucide-react';
import { Initiative, Milestone } from '../../types';

interface MilestonesProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

const STATUS_OPTIONS: Milestone['status'][] = ['Not started', 'In progress', 'Completed', 'Delayed'];

const STATUS_CONFIG: Record<Milestone['status'], { color: string; icon: React.ReactNode; badge: string }> = {
  'Not started': { color: 'text-gray-400', icon: <Circle size={16} />, badge: 'bg-gray-100 text-gray-500' },
  'In progress': { color: 'text-blue-500', icon: <Clock size={16} />, badge: 'bg-blue-100 text-blue-700' },
  'Completed': { color: 'text-emerald-500', icon: <CheckCircle2 size={16} />, badge: 'bg-emerald-100 text-emerald-700' },
  'Delayed': { color: 'text-red-500', icon: <AlertTriangle size={16} />, badge: 'bg-red-100 text-red-700' },
};

const OWNER_OPTIONS = [
  'Sarah Chen', 'James Wilson', 'Michael Osei', 'Anna Reyes', 'Priya Nair',
  'Tom Bradley', 'Laura Kim', 'David Park', 'Emma Foster', 'Chris Morgan'
];

function MilestoneCard({
  milestone,
  onUpdate,
  onDelete,
}: {
  milestone: Milestone;
  onUpdate: (u: Partial<Milestone>) => void;
  onDelete: () => void;
}) {
  const cfg = STATUS_CONFIG[milestone.status];

  return (
    <div className={`bg-white rounded-xl border shadow-sm p-5 space-y-4 ${
      milestone.status === 'Delayed' ? 'border-red-100' : 'border-gray-100'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`shrink-0 ${cfg.color}`}>{cfg.icon}</div>
        <input
          value={milestone.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Milestone title…"
          className="flex-1 text-sm font-semibold text-gray-800 border-0 border-b border-transparent hover:border-gray-200 focus:border-blue-500 focus:outline-none bg-transparent transition-all"
        />
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>
          {milestone.status}
        </span>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Due Date</label>
          <input
            type="date"
            value={milestone.dueDate}
            onChange={(e) => onUpdate({ dueDate: e.target.value })}
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Status</label>
          <select
            value={milestone.status}
            onChange={(e) => onUpdate({ status: e.target.value as Milestone['status'] })}
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 appearance-none cursor-pointer"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Owner</label>
          <select
            value={milestone.owner}
            onChange={(e) => onUpdate({ owner: e.target.value })}
            className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 appearance-none cursor-pointer"
          >
            <option value="">Select owner…</option>
            {OWNER_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">Description</label>
        <textarea
          value={milestone.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder="What needs to be achieved at this milestone?…"
          rows={2}
          className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder:text-gray-400 resize-none"
        />
      </div>
    </div>
  );
}

export function Milestones({ initiative, onChange }: MilestonesProps) {
  const addMilestone = () => {
    const m: Milestone = {
      id: Math.random().toString(36).slice(2, 10),
      title: 'New Milestone',
      dueDate: '',
      status: 'Not started',
      owner: '',
      description: '',
    };
    onChange({ milestones: [...initiative.milestones, m] });
  };

  const updateMilestone = (id: string, updates: Partial<Milestone>) => {
    onChange({
      milestones: initiative.milestones.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    });
  };

  const deleteMilestone = (id: string) => {
    onChange({ milestones: initiative.milestones.filter((m) => m.id !== id) });
  };

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = initiative.milestones.filter((m) => m.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Summary */}
      {initiative.milestones.length > 0 && (
        <div className="grid grid-cols-4 gap-3">
          {STATUS_OPTIONS.map((s) => {
            const cfg = STATUS_CONFIG[s];
            return (
              <div key={s} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
                <div className={`flex justify-center mb-1 ${cfg.color}`}>{cfg.icon}</div>
                <div className="text-xl font-bold text-gray-800">{counts[s]}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">{s}</div>
              </div>
            );
          })}
        </div>
      )}

      {initiative.milestones.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <Flag size={28} className="text-gray-300" />
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">No milestones yet</h3>
          <p className="text-xs text-gray-400 mb-6">Add key milestones to track initiative progress</p>
          <button
            onClick={addMilestone}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={14} />
            ADD MILESTONE
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {initiative.milestones.map((m) => (
              <MilestoneCard
                key={m.id}
                milestone={m}
                onUpdate={(u) => updateMilestone(m.id, u)}
                onDelete={() => deleteMilestone(m.id)}
              />
            ))}
          </div>
          <button
            onClick={addMilestone}
            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm font-medium text-gray-400 hover:border-blue-300 hover:text-blue-500 transition-colors"
          >
            <Plus size={16} />
            Add Another Milestone
          </button>
        </>
      )}
    </div>
  );
}
