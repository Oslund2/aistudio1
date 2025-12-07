import { useState, useEffect } from 'react';
import { Sparkles, Wand2, FileText, Users, Image as ImageIcon, Video, Mic } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Character = Database['public']['Tables']['characters']['Row'];

interface AIStudioProps {
  seriesId: string | null;
  onNavigate: (view: string) => void;
}

export function AIStudio({ seriesId, onNavigate }: AIStudioProps) {
  const [activeTab, setActiveTab] = useState<'script' | 'image' | 'video' | 'voice'>('script');

  const tabs = [
    { id: 'script', label: 'Script Generation', icon: FileText },
    { id: 'image', label: 'Image Generation', icon: ImageIcon },
    { id: 'video', label: 'Video Generation', icon: Video },
    { id: 'voice', label: 'Voice Generation', icon: Mic },
  ];

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-md">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI Studio</h1>
              <p className="text-gray-600">Generate content using AI</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-all ${
                    isActive
                      ? 'text-scripps-blue border-b-2 border-scripps-blue bg-blue-50'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6">
            {activeTab === 'script' && <ScriptGeneration seriesId={seriesId} onNavigate={onNavigate} />}
            {activeTab === 'image' && <ImageGeneration seriesId={seriesId} />}
            {activeTab === 'video' && <VideoGeneration />}
            {activeTab === 'voice' && <VoiceGeneration seriesId={seriesId} />}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ScriptGenerationProps {
  seriesId: string | null;
  onNavigate: (view: string) => void;
}

function ScriptGeneration({ seriesId, onNavigate }: ScriptGenerationProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    episodeNumber: '',
    theme: '',
    mainCharacters: [] as string[],
    vocabularyWords: '',
    plotSummary: '',
    tone: 'comedic',
  });
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadCharacters();
  }, [seriesId]);

  const loadCharacters = async () => {
    try {
      let query = supabase.from('characters').select('*');
      if (seriesId) {
        query = query.eq('series_id', seriesId);
      }
      const { data } = await query;
      setCharacters(data || []);
    } catch (error) {
      console.error('Error loading characters:', error);
    }
  };

  const handleGenerate = async () => {
    if (!formData.title || !formData.theme) {
      alert('Please fill in the required fields');
      return;
    }

    setGenerating(true);

    try {
      const vocabularyArray = formData.vocabularyWords
        .split(',')
        .map((w) => w.trim())
        .filter(Boolean);

      const scriptData = {
        series_id: seriesId,
        title: formData.title,
        episode_number: formData.episodeNumber ? parseInt(formData.episodeNumber) : null,
        theme: formData.theme,
        synopsis: formData.plotSummary,
        vocabulary_words: vocabularyArray,
        ai_generated: true,
        generation_prompt: JSON.stringify(formData),
        status: 'draft',
      };

      const { data: script, error } = await supabase
        .from('scripts')
        .insert([scriptData])
        .select()
        .single();

      if (error) throw error;

      alert('Script created successfully! Note: Full AI generation integration coming soon.');
      onNavigate('scripts');
    } catch (error) {
      console.error('Error generating script:', error);
      alert('Failed to generate script. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Wand2 className="w-6 h-6 text-purple-600 mt-1" />
          <div>
            <h3 className="font-semibold text-purple-900 mb-1">AI-Powered Script Generation</h3>
            <p className="text-sm text-purple-800">
              Generate complete episode scripts using Gemini 3. Provide details about your episode, select characters, and let AI create a full 22-minute script structure with acts, scenes, and dialogue.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Episode Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
            placeholder="e.g., Spell-Mageddon"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Episode Number
          </label>
          <input
            type="number"
            value={formData.episodeNumber}
            onChange={(e) => setFormData({ ...formData, episodeNumber: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
            placeholder="e.g., 1"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Theme/Focus *
        </label>
        <input
          type="text"
          value={formData.theme}
          onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
          placeholder="e.g., Overcoming anxiety in competition"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Main Characters
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {characters.map((character) => {
            const isSelected = formData.mainCharacters.includes(character.id);
            return (
              <button
                key={character.id}
                onClick={() => {
                  if (isSelected) {
                    setFormData({
                      ...formData,
                      mainCharacters: formData.mainCharacters.filter((id) => id !== character.id),
                    });
                  } else {
                    setFormData({
                      ...formData,
                      mainCharacters: [...formData.mainCharacters, character.id],
                    });
                  }
                }}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  isSelected
                    ? 'border-scripps-blue bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-medium text-gray-900">{character.name}</div>
                {character.age && <div className="text-xs text-gray-600">Age {character.age}</div>}
              </button>
            );
          })}
        </div>
        {characters.length === 0 && (
          <p className="text-sm text-gray-600 mt-2">
            No characters available.{' '}
            <button
              onClick={() => onNavigate('characters')}
              className="text-scripps-blue hover:underline"
            >
              Create characters first
            </button>
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Vocabulary Words (Spelling Bee)
        </label>
        <input
          type="text"
          value={formData.vocabularyWords}
          onChange={(e) => setFormData({ ...formData, vocabularyWords: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
          placeholder="Comma-separated words (e.g., sesquipedalian, onomatopoeia, cryptography)"
        />
        <p className="text-xs text-gray-600 mt-1">
          These words will be naturally integrated into the script
        </p>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Plot Summary/Direction
        </label>
        <textarea
          value={formData.plotSummary}
          onChange={(e) => setFormData({ ...formData, plotSummary: e.target.value })}
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
          placeholder="Describe the main plot points, conflicts, and resolution you want in the episode..."
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Tone
        </label>
        <select
          value={formData.tone}
          onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
        >
          <option value="comedic">Comedic</option>
          <option value="dramatic">Dramatic</option>
          <option value="inspirational">Inspirational</option>
          <option value="suspenseful">Suspenseful</option>
        </select>
      </div>

      <div className="pt-4">
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 text-lg"
        >
          <Sparkles className="w-6 h-6" />
          {generating ? 'Generating Script...' : 'Generate Episode Script'}
        </button>
        <p className="text-xs text-gray-600 text-center mt-2">
          Note: Full Gemini 3 integration coming soon. This will create a script template.
        </p>
      </div>
    </div>
  );
}

function ImageGeneration({ seriesId }: { seriesId: string | null }) {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <ImageIcon className="w-8 h-8 text-white" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Image Generation</h3>
      <p className="text-gray-600 mb-4">
        Generate character references, backgrounds, and scene images using Gemini 3
      </p>
      <p className="text-sm text-scripps-blue">Coming soon...</p>
    </div>
  );
}

function VideoGeneration() {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center mx-auto mb-4">
        <Video className="w-8 h-8 text-white" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Video Generation</h3>
      <p className="text-gray-600 mb-4">
        Create animated claymation clips using Veo 3 from static images
      </p>
      <p className="text-sm text-scripps-blue">Coming soon...</p>
    </div>
  );
}

function VoiceGeneration({ seriesId }: { seriesId: string | null }) {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-gradient-to-br from-scripps-yellow to-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
        <Mic className="w-8 h-8 text-white" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">Voice Generation</h3>
      <p className="text-gray-600 mb-4">
        Generate character voices and dialogue using Eleven Labs
      </p>
      <p className="text-sm text-scripps-blue">Coming soon...</p>
    </div>
  );
}
