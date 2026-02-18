import { AIEnhanceRequest, AIEnhanceResult } from './types';

const AI_API_KEY_STORAGE = 'wave_anthropic_api_key';

export function getStoredApiKey(): string {
  return localStorage.getItem(AI_API_KEY_STORAGE) || '';
}

export function setStoredApiKey(key: string): void {
  localStorage.setItem(AI_API_KEY_STORAGE, key);
}

function buildPrompt(request: AIEnhanceRequest): string {
  const { fieldLabel, currentValue, initiativeContext, enhanceType } = request;
  const ctx = initiativeContext;

  const contextBlock = `
Initiative Context:
- Name: ${ctx.name || '(not set)'}
- Stage: ${ctx.stage || '(not set)'}
- Workstream: ${ctx.workstream || '(not set)'}
- Description: ${ctx.description || '(not set)'}
`.trim();

  const currentBlock = currentValue
    ? `Current value of "${fieldLabel}":\n${currentValue}`
    : `The field "${fieldLabel}" is currently empty.`;

  const taskMap: Record<string, string> = {
    improve: `Improve and polish the text for the field "${fieldLabel}". Make it more concise, professional, and impactful. Maintain the original meaning and facts but elevate the quality of writing.`,
    expand: `Expand and enrich the content for the field "${fieldLabel}". Add useful detail, structure the information clearly, and make it more comprehensive while staying relevant to the initiative context.`,
    summarize: `Summarize the content of the field "${fieldLabel}" to be more concise, removing redundancy while preserving all key information.`,
    suggest: `Generate 3 strong suggestions for the field "${fieldLabel}" based on the initiative context. Each suggestion should be complete and ready to use.`,
  };

  const task = taskMap[enhanceType] || taskMap.improve;

  return `You are an expert management consultant helping a transformation programme manager with their initiative tracking in a McKinsey Wave-style tool.

${contextBlock}

${currentBlock}

Task: ${task}

Instructions:
- Provide exactly 3 suggestions (numbered 1, 2, 3)
- Each suggestion should be on its own paragraph, starting with "1.", "2.", "3."
- Write in a professional, business consulting style
- Be specific, actionable, and concise
- Do NOT include meta-commentary or explanations — just the suggestions
- After the 3 suggestions, add a line "EXPLANATION:" followed by a 1-2 sentence explanation of the improvements made`;
}

function parseSuggestions(text: string): AIEnhanceResult {
  // Split out explanation
  const parts = text.split(/EXPLANATION:/i);
  const suggestionsText = parts[0] || text;
  const explanation = parts[1]?.trim() || '';

  // Parse numbered suggestions
  const suggestions: string[] = [];
  const lines = suggestionsText.split('\n');
  let current = '';

  for (const line of lines) {
    const match = line.match(/^(\d+)\.\s*(.*)/);
    if (match) {
      if (current) suggestions.push(current.trim());
      current = match[2];
    } else if (current && line.trim()) {
      current += '\n' + line;
    }
  }
  if (current.trim()) suggestions.push(current.trim());

  // Fallback: if no numbered list found, treat as single suggestion
  if (suggestions.length === 0 && suggestionsText.trim()) {
    suggestions.push(suggestionsText.trim());
  }

  return { suggestions, explanation };
}

export async function enhanceWithAI(
  request: AIEnhanceRequest,
  apiKey: string
): Promise<AIEnhanceResult> {
  if (!apiKey) {
    throw new Error('No Anthropic API key configured. Please add your API key in Settings.');
  }

  const prompt = buildPrompt(request);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-calls': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = (err as any)?.error?.message || `API error ${response.status}`;
    throw new Error(msg);
  }

  const data = await response.json();
  const text = data?.content?.[0]?.text || '';
  return parseSuggestions(text);
}

// Determine best enhance type for a given field
export function getEnhanceType(fieldKey: string): AIEnhanceRequest['enhanceType'] {
  const expandFields = ['description', 'keyAssumptions', 'moneyStep'];
  const summarizeFields = ['actionsFromLastWeek', 'transformationTeamComments'];
  const suggestFields = ['actionsForNextWeek', 'criticalDecision'];

  if (expandFields.includes(fieldKey)) return 'expand';
  if (summarizeFields.includes(fieldKey)) return 'summarize';
  if (suggestFields.includes(fieldKey)) return 'suggest';
  return 'improve';
}
