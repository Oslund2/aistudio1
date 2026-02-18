
import { Initiative } from '../../types';
import {
  TextField, TextAreaField, SelectField, DateField, SectionHeader
} from '../shared/FormFields';
import { STAGE_OPTIONS, WEEKLY_STATUS_OPTIONS } from '../../sampleData';
import { AlertTriangle, Users } from 'lucide-react';

interface WeeklyStatusProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

export function WeeklyStatus({ initiative, onChange }: WeeklyStatusProps) {
  const aiCtx = {
    name: initiative.name,
    stage: initiative.stage,
    workstream: initiative.accountableWorkstream,
    description: initiative.description,
  };

  const statusColors: Record<string, string> = {
    'On track': 'border-emerald-300 bg-emerald-50',
    'Some issues': 'border-amber-300 bg-amber-50',
    'Leadership attention': 'border-red-300 bg-red-50',
    'On hold': 'border-gray-300 bg-gray-50',
    'Cancelled': 'border-gray-200 bg-gray-50',
  };

  const statusTextColors: Record<string, string> = {
    'On track': 'text-emerald-700',
    'Some issues': 'text-amber-700',
    'Leadership attention': 'text-red-700',
    'On hold': 'text-gray-500',
    'Cancelled': 'text-gray-400',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Status Banner */}
      <div className={`rounded-2xl border-2 p-5 ${statusColors[initiative.weeklyStatus] || 'border-gray-200 bg-gray-50'}`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Current Weekly Status
            </div>
            <div className={`text-xl font-bold ${statusTextColors[initiative.weeklyStatus] || 'text-gray-700'}`}>
              {initiative.weeklyStatus}
            </div>
            {initiative.planningSummary && (
              <div className="text-xs text-gray-500 mt-1">{initiative.planningSummary}</div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <div className={`relative w-10 h-5 rounded-full transition-colors ${
                initiative.selectedForIOMeeting ? 'bg-blue-500' : 'bg-gray-200'
              }`}>
                <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  initiative.selectedForIOMeeting ? 'translate-x-5' : ''
                }`} />
                <input
                  type="checkbox"
                  checked={initiative.selectedForIOMeeting}
                  onChange={(e) => onChange({ selectedForIOMeeting: e.target.checked })}
                  className="sr-only"
                />
              </div>
              <span className="text-xs text-gray-600 flex items-center gap-1">
                <Users size={12} />
                Select for IO Meeting
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Status Classification */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader title="Status Classification" />
        <div className="grid grid-cols-2 gap-6">
          <SelectField
            label="Stage"
            value={initiative.stage}
            onChange={(v) => onChange({ stage: v as any })}
            options={STAGE_OPTIONS}
          />
          <SelectField
            label="Weekly Status"
            value={initiative.weeklyStatus}
            onChange={(v) => onChange({ weeklyStatus: v as any })}
            options={WEEKLY_STATUS_OPTIONS}
          />
        </div>
        <div className="grid grid-cols-3 gap-6">
          <TextField
            label="Planning Summary"
            fieldKey="planningSummary"
            value={initiative.planningSummary}
            onChange={(v) => onChange({ planningSummary: v })}
            placeholder="e.g. In planning (L3)"
          />
          <DateField
            label="L3 Latest Estimated Date"
            value={initiative.l3LatestEstimatedDate}
            onChange={(v) => onChange({ l3LatestEstimatedDate: v })}
          />
          <DateField
            label="L4 Latest Estimated Date"
            value={initiative.l4LatestEstimatedDate}
            onChange={(v) => onChange({ l4LatestEstimatedDate: v })}
          />
        </div>
      </div>

      {/* Narrative fields */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader title="Status Narrative" />
        <TextAreaField
          label="Status Rationale"
          fieldKey="statusRationale"
          value={initiative.statusRationale}
          onChange={(v) => onChange({ statusRationale: v })}
          placeholder="Explain the current status and any key developments this week…"
          rows={4}
          aiContext={aiCtx}
        />
        <TextAreaField
          label="Rationale for Discussion in Transformation Partner Meeting"
          fieldKey="rationaleForDiscussion"
          value={initiative.rationaleForDiscussion}
          onChange={(v) => onChange({ rationaleForDiscussion: v })}
          placeholder="Why does this need to be discussed in the next meeting?…"
          rows={3}
          aiContext={aiCtx}
        />
      </div>

      {/* Actions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader
          title="Weekly Actions"
          subtitle="Track commitments and accountability"
        />
        <TextAreaField
          label="Actions from Last Week: What Did I Commit to Do?"
          fieldKey="actionsFromLastWeek"
          value={initiative.actionsFromLastWeek}
          onChange={(v) => onChange({ actionsFromLastWeek: v })}
          placeholder="List the actions you committed to last week…"
          rows={4}
          aiContext={aiCtx}
        />
        <TextAreaField
          label="Actions for Next Week: What Am I Committing to Do?"
          fieldKey="actionsForNextWeek"
          value={initiative.actionsForNextWeek}
          onChange={(v) => onChange({ actionsForNextWeek: v })}
          placeholder="List your commitments for next week…"
          rows={4}
          aiContext={aiCtx}
        />
      </div>

      {/* Leadership & Escalations */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader
          title="Leadership & Escalations"
          subtitle="Decisions needed and transformation team input"
        />
        {initiative.criticalDecision && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100">
            <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-xs text-red-600">This initiative has a pending critical decision</p>
          </div>
        )}
        <TextAreaField
          label="Critical Decision Needed from Leadership"
          fieldKey="criticalDecision"
          value={initiative.criticalDecision}
          onChange={(v) => onChange({ criticalDecision: v })}
          placeholder="What decision do you need leadership to make?…"
          rows={3}
          aiContext={aiCtx}
        />
        <TextAreaField
          label="Transformation Team Comments"
          fieldKey="transformationTeamComments"
          value={initiative.transformationTeamComments}
          onChange={(v) => onChange({ transformationTeamComments: v })}
          placeholder="Comments from the transformation team…"
          rows={3}
          aiContext={aiCtx}
        />
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-600 uppercase tracking-wider">
            Data Hygiene Exemptions
          </label>
          <input
            type="text"
            value={initiative.dataHygieneExemptions}
            onChange={(e) => onChange({ dataHygieneExemptions: e.target.value })}
            disabled
            className="w-full px-3 py-2 text-sm border border-gray-100 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed"
            placeholder="Read-only — managed by transformation team"
          />
        </div>
      </div>
    </div>
  );
}
