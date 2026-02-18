import { useState } from 'react';
import {
  Waves, Plus, Search, ChevronDown, ChevronRight,
  CheckCircle2, AlertTriangle, PauseCircle, XCircle
} from 'lucide-react';
import { Initiative, WeeklyStatus } from '../types';

interface SidebarProps {
  initiatives: Initiative[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}

const STATUS_CONFIG: Record<WeeklyStatus, { color: string; icon: React.ReactNode }> = {
  'On track': {
    color: 'text-emerald-500',
    icon: <CheckCircle2 size={12} />,
  },
  'Some issues': {
    color: 'text-amber-500',
    icon: <AlertTriangle size={12} />,
  },
  'Leadership attention': {
    color: 'text-red-500',
    icon: <AlertTriangle size={12} />,
  },
  'On hold': {
    color: 'text-gray-400',
    icon: <PauseCircle size={12} />,
  },
  Cancelled: {
    color: 'text-gray-300',
    icon: <XCircle size={12} />,
  },
};

const STAGE_BADGE: Record<string, string> = {
  'L0 (Idea)': 'bg-gray-100 text-gray-500',
  'L1 (Identified)': 'bg-sky-100 text-sky-700',
  'L2 (Validated)': 'bg-blue-100 text-blue-700',
  'L3 (Planned)': 'bg-indigo-100 text-indigo-700',
  'L4 (Executed)': 'bg-violet-100 text-violet-700',
  'L5 (Realised)': 'bg-emerald-100 text-emerald-700',
};

function stageShort(stage: string) {
  const match = stage.match(/^(L\d)/);
  return match ? match[1] : '??';
}

export function Sidebar({ initiatives, selectedId, onSelect, onNew }: SidebarProps) {
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const filtered = initiatives.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.accountableWorkstream.toLowerCase().includes(search.toLowerCase())
  );

  // Group by workstream
  const grouped: Record<string, Initiative[]> = {};
  for (const init of filtered) {
    const ws = init.accountableWorkstream || 'Unassigned';
    if (!grouped[ws]) grouped[ws] = [];
    grouped[ws].push(init);
  }

  return (
    <div
      className={`flex flex-col bg-[#0f1f3d] text-white transition-all duration-300 ${
        collapsed ? 'w-14' : 'w-72'
      } min-h-screen`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center shrink-0">
          <Waves size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-sm font-bold tracking-tight">Wave</div>
            <div className="text-[10px] text-blue-300 tracking-widest uppercase">Transformation</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-white/40 hover:text-white/70 transition-colors"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {!collapsed && (
        <>
          {/* Search */}
          <div className="px-3 py-3">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search initiatives…"
                className="w-full pl-8 pr-3 py-2 text-xs bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all"
              />
            </div>
          </div>

          {/* New Initiative Button */}
          <div className="px-3 pb-3">
            <button
              onClick={onNew}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs font-semibold transition-colors"
            >
              <Plus size={14} />
              New Initiative
            </button>
          </div>

          {/* Initiative List */}
          <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-4">
            {Object.entries(grouped).map(([workstream, items]) => (
              <div key={workstream}>
                <div className="px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-white/30 truncate">
                  {workstream}
                </div>
                <div className="space-y-0.5">
                  {items.map((init) => {
                    const statusCfg = STATUS_CONFIG[init.weeklyStatus] || STATUS_CONFIG['On track'];
                    const stageBadge = STAGE_BADGE[init.stage] || 'bg-gray-100 text-gray-500';
                    const isSelected = init.id === selectedId;

                    return (
                      <button
                        key={init.id}
                        onClick={() => onSelect(init.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-all group ${
                          isSelected
                            ? 'bg-blue-500/20 border border-blue-500/30'
                            : 'hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${stageBadge}`}>
                            {stageShort(init.stage)}
                          </span>
                          <span className="text-xs text-white/80 font-medium leading-snug flex-1 truncate">
                            {init.name}
                          </span>
                          <span className={`shrink-0 mt-0.5 ${statusCfg.color}`}>
                            {statusCfg.icon}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="px-3 py-6 text-center text-white/30 text-xs">No initiatives found</div>
            )}
          </div>

          {/* Summary footer */}
          <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between">
            <span className="text-[10px] text-white/30">{initiatives.length} initiatives</span>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="text-emerald-400">
                {initiatives.filter((i) => i.weeklyStatus === 'On track').length} on track
              </span>
              <span className="text-amber-400">
                {initiatives.filter((i) => i.weeklyStatus === 'Some issues').length} issues
              </span>
            </div>
          </div>
        </>
      )}

      {/* Collapsed state - just icons */}
      {collapsed && (
        <div className="flex-1 flex flex-col items-center pt-4 gap-2">
          <button
            onClick={onNew}
            className="w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-400 flex items-center justify-center transition-colors"
            title="New Initiative"
          >
            <Plus size={14} />
          </button>
          {initiatives.slice(0, 8).map((init) => {
            const statusCfg = STATUS_CONFIG[init.weeklyStatus] || STATUS_CONFIG['On track'];
            return (
              <button
                key={init.id}
                onClick={() => onSelect(init.id)}
                title={init.name}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                  init.id === selectedId ? 'bg-blue-500/30' : 'hover:bg-white/10'
                }`}
              >
                <span className={statusCfg.color}>{statusCfg.icon}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
