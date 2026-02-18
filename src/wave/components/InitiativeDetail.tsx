import { useState } from 'react';
import {
  LayoutDashboard, Clock, Activity, TrendingUp, Briefcase, Flag, BarChart3, Paperclip,
  ChevronLeft, Save, Trash2
} from 'lucide-react';
import { Initiative, TabName } from '../types';
import { Overview } from './tabs/Overview';
import { Timeline } from './tabs/Timeline';
import { WeeklyStatus } from './tabs/WeeklyStatus';
import { Impacts } from './tabs/Impacts';
import { BusinessCase } from './tabs/BusinessCase';
import { Milestones } from './tabs/Milestones';
import { KPIs } from './tabs/KPIs';
import { Attachments } from './tabs/Attachments';

interface InitiativeDetailProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
  onDelete: () => void;
  onBack?: () => void;
}

const TABS: { id: TabName; label: string; icon: React.ReactNode; count?: (i: Initiative) => number }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={14} /> },
  { id: 'timeline', label: 'Timeline', icon: <Clock size={14} /> },
  { id: 'weekly-status', label: 'Weekly Status', icon: <Activity size={14} /> },
  { id: 'impacts', label: 'Impacts', icon: <TrendingUp size={14} />, count: (i) => i.impacts.length },
  { id: 'business-case', label: 'Business Case', icon: <Briefcase size={14} /> },
  { id: 'milestones', label: 'Milestones', icon: <Flag size={14} />, count: (i) => i.milestones.length },
  { id: 'kpis', label: 'KPIs', icon: <BarChart3 size={14} />, count: (i) => i.kpis.length },
  { id: 'attachments', label: 'Attachments', icon: <Paperclip size={14} />, count: (i) => i.attachments.length },
];

const STATUS_COLORS: Record<string, string> = {
  'On track': 'bg-emerald-100 text-emerald-700',
  'Some issues': 'bg-amber-100 text-amber-700',
  'Leadership attention': 'bg-red-100 text-red-700',
  'On hold': 'bg-gray-100 text-gray-600',
  'Cancelled': 'bg-gray-100 text-gray-400',
};

export function InitiativeDetail({ initiative, onChange, onDelete, onBack }: InitiativeDetailProps) {
  const [activeTab, setActiveTab] = useState<TabName>('overview');
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      onDelete();
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-3 flex items-center gap-4 shrink-0">
        {onBack && (
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold text-gray-900 truncate">{initiative.name}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-gray-400">{initiative.accountableWorkstream || 'No workstream'}</span>
            <span className="text-gray-200">·</span>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[initiative.weeklyStatus] || 'bg-gray-100 text-gray-600'}`}>
              {initiative.weeklyStatus}
            </span>
            <span className="text-[10px] text-gray-400 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full font-medium">
              {initiative.stage}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDelete}
            className={`p-2 rounded-lg transition-colors ${
              confirmDelete
                ? 'bg-red-100 text-red-600'
                : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
            }`}
            title={confirmDelete ? 'Click again to confirm delete' : 'Delete initiative'}
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              saved
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-[#0f1f3d] text-white hover:bg-blue-900'
            }`}
          >
            <Save size={13} />
            {saved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-100 px-6 shrink-0">
        <div className="flex items-center gap-0 overflow-x-auto">
          {TABS.map((tab) => {
            const count = tab.count ? tab.count(initiative) : undefined;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-[#0f1f3d] text-[#0f1f3d]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
                }`}
              >
                {tab.icon}
                {tab.label}
                {count !== undefined && count > 0 && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-[#0f1f3d] text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
        {activeTab === 'overview' && (
          <Overview initiative={initiative} onChange={onChange} />
        )}
        {activeTab === 'timeline' && (
          <Timeline initiative={initiative} onChange={onChange} />
        )}
        {activeTab === 'weekly-status' && (
          <WeeklyStatus initiative={initiative} onChange={onChange} />
        )}
        {activeTab === 'impacts' && (
          <Impacts initiative={initiative} onChange={onChange} />
        )}
        {activeTab === 'business-case' && (
          <BusinessCase initiative={initiative} onChange={onChange} />
        )}
        {activeTab === 'milestones' && (
          <Milestones initiative={initiative} onChange={onChange} />
        )}
        {activeTab === 'kpis' && (
          <KPIs initiative={initiative} onChange={onChange} />
        )}
        {activeTab === 'attachments' && (
          <Attachments initiative={initiative} onChange={onChange} />
        )}
      </div>
    </div>
  );
}
