import { AIEnhanceButton } from '../AIEnhanceButton';
import { AIEnhanceRequest } from '../../types';

type InitiativeCtx = AIEnhanceRequest['initiativeContext'];

// ─── Text Input ──────────────────────────────────────────────────────────────
interface TextFieldProps {
  label: string;
  fieldKey: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  aiContext?: InitiativeCtx;
  required?: boolean;
  type?: 'text' | 'number';
}

export function TextField({
  label, fieldKey, value, onChange, placeholder, aiContext, required, type = 'text'
}: TextFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-gray-600 uppercase tracking-wider">
          {label}{required && <span className="text-red-400 ml-0.5">*</span>}
        </label>
        {aiContext && (
          <AIEnhanceButton
            fieldKey={fieldKey}
            fieldLabel={label}
            currentValue={value}
            initiativeContext={aiContext}
            onApply={onChange}
            compact
          />
        )}
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `Enter ${label.toLowerCase()}…`}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400"
      />
    </div>
  );
}

// ─── Text Area ────────────────────────────────────────────────────────────────
interface TextAreaProps {
  label: string;
  fieldKey: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  aiContext?: InitiativeCtx;
}

export function TextAreaField({
  label, fieldKey, value, onChange, placeholder, rows = 4, aiContext
}: TextAreaProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-gray-600 uppercase tracking-wider">
          {label}
        </label>
        {aiContext && (
          <AIEnhanceButton
            fieldKey={fieldKey}
            fieldLabel={label}
            currentValue={value}
            initiativeContext={aiContext}
            onApply={onChange}
            compact
          />
        )}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `Enter ${label.toLowerCase()}…`}
        rows={rows}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-400 resize-y"
      />
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
}

export function SelectField({
  label, value, onChange, options, placeholder = 'Select…', disabled
}: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-600 uppercase tracking-wider">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-50 disabled:text-gray-400 appearance-none cursor-pointer"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center' }}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o || '(not set)'}</option>
        ))}
      </select>
    </div>
  );
}

// ─── Multi Select ─────────────────────────────────────────────────────────────
interface MultiSelectProps {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  options: string[];
}

export function MultiSelectField({ label, value, onChange, options }: MultiSelectProps) {
  const toggle = (opt: string) => {
    if (value.includes(opt)) {
      onChange(value.filter((v) => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-600 uppercase tracking-wider">{label}</label>
      <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-lg bg-white min-h-[44px]">
        {value.length > 0 ? (
          value.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full border border-blue-100"
            >
              {v}
              <button
                onClick={() => toggle(v)}
                className="text-blue-400 hover:text-blue-600 ml-0.5"
              >
                ×
              </button>
            </span>
          ))
        ) : (
          <span className="text-sm text-gray-400">None selected</span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options
          .filter((o) => !value.includes(o))
          .map((o) => (
            <button
              key={o}
              onClick={() => toggle(o)}
              className="px-2.5 py-1 text-xs font-medium text-gray-600 bg-gray-50 border border-gray-200 rounded-full hover:bg-gray-100 hover:border-gray-300 transition-colors"
            >
              + {o}
            </button>
          ))}
      </div>
    </div>
  );
}

// ─── Date Field ───────────────────────────────────────────────────────────────
interface DateFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

export function DateField({ label, value, onChange }: DateFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-600 uppercase tracking-wider">{label}</label>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
      />
    </div>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="pb-3 border-b border-gray-100 mb-4">
      <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
  );
}
