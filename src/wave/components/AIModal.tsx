import { useState } from 'react';
import { X, Check, Copy, ChevronLeft, ChevronRight, AlertCircle, Sparkles } from 'lucide-react';
import { AIEnhanceResult } from '../types';

interface AIModalProps {
  fieldLabel: string;
  result: AIEnhanceResult | null;
  error: string | null;
  currentValue: string;
  onApply: (value: string) => void;
  onClose: () => void;
}

export function AIModal({ fieldLabel, result, error, currentValue, onApply, onClose }: AIModalProps) {
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);

  const suggestions = result?.suggestions || [];
  const current = suggestions[selected] || '';

  const handleCopy = () => {
    navigator.clipboard.writeText(current).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <Sparkles size={16} className="text-violet-600" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900">AI Enhancement</h2>
              <p className="text-xs text-gray-500">{fieldLabel}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error ? (
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
              <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-700">Enhancement failed</p>
                <p className="text-sm text-red-600 mt-1">{error}</p>
              </div>
            </div>
          ) : suggestions.length > 0 ? (
            <>
              {/* Suggestion selector */}
              {suggestions.length > 1 && (
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Suggestion {selected + 1} of {suggestions.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setSelected(Math.max(0, selected - 1))}
                      disabled={selected === 0}
                      className="w-7 h-7 rounded-lg border border-gray-200 hover:bg-gray-50 flex items-center justify-center disabled:opacity-40 transition-colors"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    {suggestions.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setSelected(i)}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          i === selected ? 'bg-violet-600' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                      />
                    ))}
                    <button
                      onClick={() => setSelected(Math.min(suggestions.length - 1, selected + 1))}
                      disabled={selected === suggestions.length - 1}
                      className="w-7 h-7 rounded-lg border border-gray-200 hover:bg-gray-50 flex items-center justify-center disabled:opacity-40 transition-colors"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Suggestion content */}
              <div className="relative bg-violet-50 border border-violet-100 rounded-xl p-4">
                <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{current}</p>
              </div>

              {/* Explanation */}
              {result?.explanation && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Why this works</p>
                  <p className="text-sm text-gray-600">{result.explanation}</p>
                </div>
              )}

              {/* Current value for comparison */}
              {currentValue && (
                <details className="group">
                  <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-700 select-none">
                    View original value
                  </summary>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                    <p className="text-xs text-gray-500 whitespace-pre-wrap">{currentValue}</p>
                  </div>
                </details>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center py-8 text-gray-400 text-sm">
              No suggestions generated.
            </div>
          )}
        </div>

        {/* Footer */}
        {!error && suggestions.length > 0 && (
          <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
              >
                Discard
              </button>
              <button
                onClick={() => onApply(current)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors"
              >
                <Check size={14} />
                Apply suggestion
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
