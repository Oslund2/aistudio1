import { useState, useEffect } from 'react';
import { Plus, Search, FileText, Trash2, Edit2, CheckCircle, Clock, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';

type Script = Database['public']['Tables']['scripts']['Row'];

interface ScriptsProps {
  seriesId: string | null;
  onNavigate: (view: string) => void;
}

export function Scripts({ seriesId, onNavigate }: ScriptsProps) {
  const [scripts, setScripts] = useState<Script[]>([]);
  const [filteredScripts, setFilteredScripts] = useState<Script[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedScript, setSelectedScript] = useState<Script | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    script: Script | null;
    relatedItems: { label: string; count: number }[];
  }>({
    isOpen: false,
    script: null,
    relatedItems: [],
  });

  useEffect(() => {
    loadScripts();
  }, [seriesId]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = scripts.filter(
        (script) =>
          script.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          script.synopsis?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          script.theme?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredScripts(filtered);
    } else {
      setFilteredScripts(scripts);
    }
  }, [searchQuery, scripts]);

  const loadScripts = async () => {
    try {
      let query = supabase.from('scripts').select('*').order('created_at', { ascending: false });

      if (seriesId) {
        query = query.eq('series_id', seriesId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setScripts(data || []);
    } catch (error) {
      console.error('Error loading scripts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (script: Script) => {
    const relatedItems: { label: string; count: number }[] = [];

    try {
      const { count: actsCount } = await supabase
        .from('acts')
        .select('*', { count: 'exact', head: true })
        .eq('script_id', script.id);

      if (actsCount) {
        relatedItems.push({ label: 'Acts', count: actsCount });
      }

      const { count: scenesCount } = await supabase
        .from('scenes')
        .select('*', { count: 'exact', head: true })
        .eq('script_id', script.id);

      if (scenesCount) {
        relatedItems.push({ label: 'Scenes', count: scenesCount });
      }

      const { count: episodesCount } = await supabase
        .from('episodes')
        .select('*', { count: 'exact', head: true })
        .eq('script_id', script.id);

      if (episodesCount) {
        relatedItems.push({ label: 'Episodes', count: episodesCount });
      }
    } catch (error) {
      console.error('Error checking related items:', error);
    }

    setDeleteModal({
      isOpen: true,
      script,
      relatedItems,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.script) return;

    const { error } = await supabase
      .from('scripts')
      .delete()
      .eq('id', deleteModal.script.id);

    if (error) {
      console.error('Error deleting script:', error);
      throw error;
    }

    setScripts((prev) => prev.filter((s) => s.id !== deleteModal.script!.id));
    setDeleteModal({ isOpen: false, script: null, relatedItems: [] });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'approved':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_production':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'in_production':
        return <Clock className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-scripps-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading scripts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Scripts</h1>
            <p className="text-gray-600">Manage episode scripts and storylines</p>
          </div>
          <button
            onClick={() => onNavigate('ai-studio')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white rounded-lg hover:shadow-lg transition-all font-medium"
          >
            <Sparkles className="w-5 h-5" />
            Generate with AI
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 mb-6 border border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search scripts by title, theme, or synopsis..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
            />
          </div>
        </div>

        {filteredScripts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-scripps-blue" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No scripts yet</h3>
            <p className="text-gray-600 mb-6">Generate your first episode script with AI</p>
            <button
              onClick={() => onNavigate('ai-studio')}
              className="px-6 py-3 bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Generate Script with AI
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredScripts.map((script) => (
              <div
                key={script.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-900">{script.title}</h3>
                      <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs border ${getStatusColor(script.status)}`}>
                        {getStatusIcon(script.status)}
                        <span className="font-medium">{script.status}</span>
                      </div>
                      {script.ai_generated && (
                        <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-purple-100 text-purple-800 border border-purple-200">
                          <Sparkles className="w-3 h-3" />
                          <span className="font-medium">AI Generated</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      {script.season_number && script.episode_number && (
                        <span>S{script.season_number}E{script.episode_number}</span>
                      )}
                      <span>{script.runtime_minutes} minutes</span>
                      {script.theme && (
                        <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">{script.theme}</span>
                      )}
                    </div>

                    {script.synopsis && (
                      <p className="text-gray-700 mb-3">{script.synopsis}</p>
                    )}

                    {script.vocabulary_words.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="text-xs font-semibold text-gray-600">Vocabulary:</span>
                        {script.vocabulary_words.slice(0, 5).map((word, index) => (
                          <span
                            key={index}
                            className="text-xs px-2 py-1 bg-yellow-50 text-yellow-800 rounded border border-yellow-200 font-medium"
                          >
                            {word}
                          </span>
                        ))}
                        {script.vocabulary_words.length > 5 && (
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded border border-gray-200">
                            +{script.vocabulary_words.length - 5} more
                          </span>
                        )}
                      </div>
                    )}

                    <div className="text-xs text-gray-500">
                      Created {new Date(script.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => setSelectedScript(script)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-5 h-5 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(script)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedScript && (
        <ScriptEditor
          script={selectedScript}
          onClose={() => setSelectedScript(null)}
          onSave={() => {
            loadScripts();
            setSelectedScript(null);
          }}
        />
      )}

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, script: null, relatedItems: [] })}
        onConfirm={handleDeleteConfirm}
        entityType="Script"
        entityName={deleteModal.script?.title || ''}
        relatedItems={deleteModal.relatedItems}
        warningMessage={
          deleteModal.relatedItems.length > 0
            ? 'This script has associated acts, scenes, or episodes. All related content will be permanently deleted.'
            : 'This script will be permanently deleted from your series.'
        }
        requireTyping={deleteModal.relatedItems.length > 0}
      />
    </div>
  );
}

interface ScriptEditorProps {
  script: Script;
  onClose: () => void;
  onSave: () => void;
}

function ScriptEditor({ script, onClose, onSave }: ScriptEditorProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{script.title}</h2>
            <p className="text-sm text-gray-600">Edit script content and metadata</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-600 text-center py-12">
            Full script editor with act/scene breakdown coming soon...
          </p>
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
