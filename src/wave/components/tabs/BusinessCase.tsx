
import { Initiative } from '../../types';
import {
  TextField, TextAreaField, SelectField, SectionHeader
} from '../shared/FormFields';
import { BASELINE_MEASURE_OPTIONS } from '../../sampleData';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

interface BusinessCaseProps {
  initiative: Initiative;
  onChange: (updates: Partial<Initiative>) => void;
}

export function BusinessCase({ initiative, onChange }: BusinessCaseProps) {
  const aiCtx = {
    name: initiative.name,
    stage: initiative.stage,
    workstream: initiative.accountableWorkstream,
    description: initiative.description,
  };

  const measureSymbol = initiative.baselineMeasureUnit || '';

  const netBenefit =
    parseFloat(initiative.netRecurringBenefitsPlanned || '0') +
    parseFloat(initiative.oneTimeBenefitsPlanned || '0') -
    parseFloat(initiative.implementationCosts || '0');

  const roi =
    parseFloat(initiative.implementationCosts || '0') > 0
      ? ((netBenefit / parseFloat(initiative.implementationCosts || '1')) * 100).toFixed(0)
      : null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Financial Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <TrendingUp size={16} className="text-emerald-600" />
            </div>
            <span className="text-xs font-medium text-gray-500">Net Recurring Benefits</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {initiative.netRecurringBenefitsPlanned
              ? `${measureSymbol}${initiative.netRecurringBenefitsPlanned}`
              : '—'}
          </div>
          <div className="text-[10px] text-gray-400 mt-1">Planned annualized</div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <DollarSign size={16} className="text-blue-600" />
            </div>
            <span className="text-xs font-medium text-gray-500">One-time Benefits</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {initiative.oneTimeBenefitsPlanned
              ? `${measureSymbol}${initiative.oneTimeBenefitsPlanned}`
              : '—'}
          </div>
          <div className="text-[10px] text-gray-400 mt-1">Planned annualized</div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <TrendingDown size={16} className="text-red-500" />
            </div>
            <span className="text-xs font-medium text-gray-500">Implementation Costs</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {initiative.implementationCosts
              ? `${measureSymbol}${initiative.implementationCosts}`
              : '—'}
          </div>
          <div className="text-[10px] text-gray-400 mt-1">Planned annualized</div>
        </div>
      </div>

      {/* ROI summary */}
      {(initiative.netRecurringBenefitsPlanned || initiative.implementationCosts) && (
        <div className={`rounded-2xl border-2 p-5 ${
          netBenefit >= 0 ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">Net Value (Benefits − Implementation Costs)</div>
              <div className={`text-3xl font-bold ${netBenefit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                {netBenefit >= 0 ? '+' : ''}{measureSymbol}{netBenefit.toLocaleString()}
              </div>
            </div>
            {roi !== null && (
              <div className="text-right">
                <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">ROI</div>
                <div className={`text-3xl font-bold ${parseFloat(roi) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {roi}%
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Baseline */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader title="Baseline" subtitle="Current state measurement" />
        <div className="grid grid-cols-3 gap-6">
          <TextField
            label="Baseline Value"
            fieldKey="baselineValue"
            value={initiative.baselineValue}
            onChange={(v) => onChange({ baselineValue: v })}
            placeholder="Current value"
          />
          <TextField
            label="Baseline Target Value"
            fieldKey="baselineTargetValue"
            value={initiative.baselineTargetValue}
            onChange={(v) => onChange({ baselineTargetValue: v })}
            placeholder="Target value"
          />
          <SelectField
            label="Measure and Unit"
            value={initiative.baselineMeasureUnit}
            onChange={(v) => onChange({ baselineMeasureUnit: v as any })}
            options={BASELINE_MEASURE_OPTIONS}
          />
        </div>
      </div>

      {/* Planned Benefits */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader title="Planned Benefits & Costs" subtitle="Finalized figures for the business case" />
        <div className="grid grid-cols-3 gap-6">
          <TextField
            label="Net Recurring Benefits (Planned, Annualized)"
            fieldKey="netRecurringBenefitsPlanned"
            value={initiative.netRecurringBenefitsPlanned}
            onChange={(v) => onChange({ netRecurringBenefitsPlanned: v })}
            placeholder="e.g. 4,500"
          />
          <TextField
            label="One-time Benefits (Planned, Annualized)"
            fieldKey="oneTimeBenefitsPlanned"
            value={initiative.oneTimeBenefitsPlanned}
            onChange={(v) => onChange({ oneTimeBenefitsPlanned: v })}
            placeholder="e.g. 800"
          />
          <TextField
            label="Implementation Costs (Planned, Annualized)"
            fieldKey="implementationCosts"
            value={initiative.implementationCosts}
            onChange={(v) => onChange({ implementationCosts: v })}
            placeholder="e.g. 1,200"
          />
        </div>
      </div>

      {/* Qualitative fields */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
        <SectionHeader title="Assumptions & Success Metrics" />
        <TextAreaField
          label="Key Assumptions You Made in Quantifying Impact?"
          fieldKey="keyAssumptions"
          value={initiative.keyAssumptions}
          onChange={(v) => onChange({ keyAssumptions: v })}
          placeholder="List the key assumptions underpinning your financial estimates…"
          rows={5}
          aiContext={aiCtx}
        />
        <TextAreaField
          label="What is the Money Step and How Will You Measure Success?"
          fieldKey="moneyStep"
          value={initiative.moneyStep}
          onChange={(v) => onChange({ moneyStep: v })}
          placeholder="Define the specific, measurable indicators that confirm value realisation…"
          rows={5}
          aiContext={aiCtx}
        />
      </div>
    </div>
  );
}
