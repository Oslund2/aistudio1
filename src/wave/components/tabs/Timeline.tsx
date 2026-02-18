import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { Initiative, TimelineEntry, TimelineState } from '../../types';

interface TimelineProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

const STATE_CONFIG: Record<TimelineState, { icon: React.ReactNode; color: string; bg: string; lineColor: string }> = {
  Completed: {
    icon: <CheckCircle2 size={20} />,
    color: 'text-emerald-600',
    bg: 'bg-emerald-100 border-emerald-300',
    lineColor: 'bg-emerald-400',
  },
  Current: {
    icon: <Clock size={20} />,
    color: 'text-blue-600',
    bg: 'bg-blue-100 border-blue-400',
    lineColor: 'bg-blue-200',
  },
  'Not started': {
    icon: <Circle size={20} />,
    color: 'text-gray-300',
    bg: 'bg-gray-50 border-gray-200',
    lineColor: 'bg-gray-100',
  },
};

const STAGE_OPTIONS: TimelineState[] = ['Completed', 'Current', 'Not started'];

function TimelineRow({
  entry,
  isLast,
  onUpdate,
}: {
  entry: TimelineEntry;
  isLast: boolean;
  onUpdate: (updates: Partial<TimelineEntry>) => void;
}) {
  const cfg = STATE_CONFIG[entry.state];

  return (
    <div className="flex gap-4">
      {/* Icon + Line */}
      <div className="flex flex-col items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${cfg.bg} ${cfg.color} shrink-0`}>
          {cfg.icon}
        </div>
        {!isLast && <div className={`w-0.5 flex-1 mt-1 mb-1 ${cfg.lineColor}`} style={{ minHeight: 32 }} />}
      </div>

      {/* Content */}
      <div className={`flex-1 pb-6 ${isLast ? '' : ''}`}>
        <div className={`rounded-xl border p-4 ${
          entry.state === 'Current'
            ? 'border-blue-200 bg-blue-50/50'
            : entry.state === 'Completed'
            ? 'border-emerald-100 bg-emerald-50/30'
            : 'border-gray-100 bg-white'
        }`}>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              {entry.state === 'Current' && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                  Current
                </span>
              )}
              {entry.state === 'Completed' && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Completed
                </span>
              )}
              <h4 className={`text-sm font-semibold ${
                entry.state === 'Not started' ? 'text-gray-400' : 'text-gray-800'
              }`}>
                {entry.stage}
              </h4>
            </div>

            <div className="flex items-center gap-3">
              {/* State selector */}
              <select
                value={entry.state}
                onChange={(e) => onUpdate({ state: e.target.value as TimelineState })}
                className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 cursor-pointer"
              >
                {STAGE_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>

              {/* Date type */}
              {entry.state !== 'Not started' && (
                <select
                  value={entry.dateType}
                  onChange={(e) => onUpdate({ dateType: e.target.value as 'actual' | 'forecast' })}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 cursor-pointer"
                >
                  <option value="actual">Actual</option>
                  <option value="forecast">Forecast</option>
                </select>
              )}

              {/* Date */}
              {entry.date || entry.state !== 'Not started' ? (
                <div className="flex items-center gap-1">
                  {entry.dateType === 'forecast' && entry.date && (
                    <span className="text-[10px] text-gray-400 italic">forecast</span>
                  )}
                  <input
                    type="date"
                    value={entry.date}
                    onChange={(e) => onUpdate({ date: e.target.value })}
                    className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Timeline({ initiative, onChange }: TimelineProps) {
  const updateEntry = (id: string, updates: Partial<TimelineEntry>) => {
    onChange({
      timeline: initiative.timeline.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    });
  };

  // Calculate progress
  const completed = initiative.timeline.filter((e) => e.state === 'Completed').length;
  const total = initiative.timeline.length;
  const pct = Math.round((completed / total) * 100);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Progress card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Stage Progression</h3>
            <p className="text-xs text-gray-500 mt-0.5">{completed} of {total} stages complete</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">{pct}%</div>
            <div className="text-[10px] text-gray-400 uppercase tracking-wider">Progress</div>
          </div>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Stage pills */}
        <div className="flex flex-wrap gap-1.5 mt-4">
          {initiative.timeline.map((e) => {
            return (
              <span
                key={e.id}
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                  e.state === 'Completed'
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                    : e.state === 'Current'
                    ? 'bg-blue-50 text-blue-600 border-blue-200'
                    : 'bg-gray-50 text-gray-400 border-gray-200'
                }`}
              >
                {e.stage.replace('Submitted for ', '').replace(' approval', '→')}
              </span>
            );
          })}
        </div>
      </div>

      {/* Timeline entries */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-sm font-semibold text-gray-800 pb-4 border-b border-gray-100 mb-6">
          Stage History &amp; Forecast
        </h3>
        <div>
          {initiative.timeline.map((entry, i) => (
            <TimelineRow
              key={entry.id}
              entry={entry}
              isLast={i === initiative.timeline.length - 1}
              onUpdate={(updates) => updateEntry(entry.id, updates)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
