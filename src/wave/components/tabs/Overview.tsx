
import { Initiative } from '../../types';
import {
  TextField, TextAreaField, SelectField, DateField, MultiSelectField, SectionHeader
} from '../shared/FormFields';
import {
  STAGE_OPTIONS, WEEKLY_STATUS_OPTIONS, WORKSTREAM_OPTIONS, ACCESS_OPTIONS,
  IMPACT_TYPE_OPTIONS, CROSS_FUNCTIONAL_OPTIONS, REVENUE_INITIATIVE_OPTIONS
} from '../../sampleData';
import { AIEnhanceButton } from '../AIEnhanceButton';

interface OverviewProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

const OWNER_OPTIONS = [
  'Sarah Chen', 'James Wilson', 'Michael Osei', 'Anna Reyes', 'Priya Nair',
  'Tom Bradley', 'Laura Kim', 'David Park', 'Emma Foster', 'Chris Morgan'
];

export function Overview({ initiative, onChange }: OverviewProps) {
  const aiCtx = {
    name: initiative.name,
    stage: initiative.stage,
    workstream: initiative.accountableWorkstream,
    description: initiative.description,
  };

  const STATUS_COLORS: Record<string, string> = {
    'On track': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Some issues': 'bg-amber-100 text-amber-700 border-amber-200',
    'Leadership attention': 'bg-red-100 text-red-700 border-red-200',
    'On hold': 'bg-gray-100 text-gray-600 border-gray-200',
    'Cancelled': 'bg-gray-100 text-gray-400 border-gray-200',
  };

  const STAGE_COLORS: Record<string, string> = {
    'L0 (Idea)': 'bg-gray-100 text-gray-600',
    'L1 (Identified)': 'bg-sky-100 text-sky-700',
    'L2 (Validated)': 'bg-blue-100 text-blue-700',
    'L3 (Planned)': 'bg-indigo-100 text-indigo-700',
    'L4 (Executed)': 'bg-violet-100 text-violet-700',
    'L5 (Realised)': 'bg-emerald-100 text-emerald-700',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Initiative Name + Status Banner */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <AIEnhanceButton
                fieldKey="name"
                fieldLabel="Initiative Name"
                currentValue={initiative.name}
                initiativeContext={aiCtx}
                onApply={(v) => onChange({ name: v })}
                compact
              />
            </div>
            <input
              value={initiative.name}
              onChange={(e) => onChange({ name: e.target.value })}
              className="w-full text-2xl font-bold text-gray-900 border-0 border-b-2 border-transparent hover:border-gray-200 focus:border-blue-500 focus:outline-none bg-transparent transition-all pb-1"
              placeholder="Initiative name…"
            />
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${STAGE_COLORS[initiative.stage] || 'bg-gray-100 text-gray-600'}`}>
              {initiative.stage}
            </span>
            <span className={`text-xs font-medium px-3 py-1 rounded-full border ${STATUS_COLORS[initiative.weeklyStatus] || 'bg-gray-100 text-gray-600'}`}>
              {initiative.weeklyStatus}
            </span>
          </div>
        </div>

        {/* Quick stats row */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-50">
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5">Net Recurring Benefits</div>
            <div className="text-lg font-bold text-gray-800">
              {initiative.netRecurringBenefitsIdeation ? `$${initiative.netRecurringBenefitsIdeation}k` : '—'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5">One-time Benefits</div>
            <div className="text-lg font-bold text-gray-800">
              {initiative.oneTimeBenefitsIdeation ? `$${initiative.oneTimeBenefitsIdeation}k` : '—'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-0.5">L4 Target Date</div>
            <div className="text-lg font-bold text-gray-800">
              {initiative.l4LatestEstimatedDate || '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Core Fields */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader title="Classification & Ownership" />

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

        <div className="grid grid-cols-2 gap-6">
          <SelectField
            label="Accountable Workstream"
            value={initiative.accountableWorkstream}
            onChange={(v) => onChange({ accountableWorkstream: v as any })}
            options={WORKSTREAM_OPTIONS}
          />
          <SelectField
            label="Access"
            value={initiative.access}
            onChange={(v) => onChange({ access: v as any })}
            options={ACCESS_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <SelectField
            label="Initiative Owner"
            value={initiative.initiativeOwner}
            onChange={(v) => onChange({ initiativeOwner: v })}
            options={OWNER_OPTIONS}
          />
          <SelectField
            label="Initiative Owner (Back-up)"
            value={initiative.initiativeOwnerBackup}
            onChange={(v) => onChange({ initiativeOwnerBackup: v })}
            options={OWNER_OPTIONS}
          />
        </div>

        <MultiSelectField
          label="Cross-functional Support Needed"
          value={initiative.crossFunctionalSupport}
          onChange={(v) => onChange({ crossFunctionalSupport: v as any })}
          options={CROSS_FUNCTIONAL_OPTIONS}
        />

        <div className="grid grid-cols-2 gap-6">
          <SelectField
            label="Type for Initiative Impact"
            value={initiative.typeForInitiativeImpact}
            onChange={(v) => onChange({ typeForInitiativeImpact: v as any })}
            options={IMPACT_TYPE_OPTIONS}
          />
          <SelectField
            label="Is this a Revenue Initiative?"
            value={initiative.isRevenueInitiative}
            onChange={(v) => onChange({ isRevenueInitiative: v as any })}
            options={REVENUE_INITIATIVE_OPTIONS}
          />
        </div>
      </div>

      {/* Financial Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader title="Financial Overview (Ideation Estimates)" />
        <div className="grid grid-cols-2 gap-6">
          <TextField
            label="Net Recurring Benefits (Ideation) $k"
            fieldKey="netRecurringBenefitsIdeation"
            value={initiative.netRecurringBenefitsIdeation}
            onChange={(v) => onChange({ netRecurringBenefitsIdeation: v })}
            placeholder="e.g. 4,500"
            type="number"
          />
          <TextField
            label="One-time Benefits (Ideation) $k"
            fieldKey="oneTimeBenefitsIdeation"
            value={initiative.oneTimeBenefitsIdeation}
            onChange={(v) => onChange({ oneTimeBenefitsIdeation: v })}
            placeholder="e.g. 800"
            type="number"
          />
        </div>
        <div className="grid grid-cols-2 gap-6">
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

      {/* Description */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <TextAreaField
          label="Description of Initiative"
          fieldKey="description"
          value={initiative.description}
          onChange={(v) => onChange({ description: v })}
          placeholder="Describe the initiative, its objectives, and expected outcomes…"
          rows={6}
          aiContext={aiCtx}
        />
      </div>
    </div>
  );
}
