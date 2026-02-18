import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { AIEnhanceRequest, AIEnhanceResult } from '../types';
import { enhanceWithAI, getStoredApiKey, getEnhanceType } from '../aiService';
import { AIModal } from './AIModal';

interface AIEnhanceButtonProps {
  fieldKey: string;
  fieldLabel: string;
  currentValue: string;
  initiativeContext: AIEnhanceRequest['initiativeContext'];
  onApply: (value: string) => void;
  compact?: boolean;
}

export function AIEnhanceButton({
  fieldKey,
  fieldLabel,
  currentValue,
  initiativeContext,
  onApply,
  compact = false,
}: AIEnhanceButtonProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIEnhanceResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const handleEnhance = async () => {
    const apiKey = getStoredApiKey();
    if (!apiKey) {
      setError('No API key configured. Go to Settings to add your Anthropic API key.');
      setShowModal(true);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const enhanceType = getEnhanceType(fieldKey);
      const res = await enhanceWithAI(
        {
          fieldName: fieldKey,
          fieldLabel,
          currentValue,
          initiativeContext,
          enhanceType,
        },
        apiKey
      );
      setResult(res);
      setShowModal(true);
    } catch (e: any) {
      setError(e.message || 'AI enhancement failed');
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleEnhance}
        disabled={loading}
        title={`Enhance "${fieldLabel}" with AI`}
        className={`
          inline-flex items-center gap-1.5 rounded-md font-medium transition-all
          bg-violet-600 hover:bg-violet-700 active:bg-violet-800
          text-white shadow-sm
          disabled:opacity-60 disabled:cursor-not-allowed
          ${compact
            ? 'px-2 py-1 text-xs'
            : 'px-3 py-1.5 text-xs'
          }
        `}
      >
        {loading ? (
          <Loader2 size={12} className="animate-spin" />
        ) : (
          <Sparkles size={12} />
        )}
        {loading ? 'Enhancing…' : 'Enhance with AI'}
      </button>

      {showModal && (
        <AIModal
          fieldLabel={fieldLabel}
          result={result}
          error={error}
          currentValue={currentValue}
          onApply={(val) => {
            onApply(val);
            setShowModal(false);
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
