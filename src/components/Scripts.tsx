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
  const [editedScript, setEditedScript] = useState(script);
  const [acts, setActs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedActs, setExpandedActs] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadScriptContent();
  }, [script.id]);

  const loadScriptContent = async () => {
    try {
      const { data: actsData, error: actsError } = await supabase
        .from('acts')
        .select('*')
        .eq('script_id', script.id)
        .order('act_number', { ascending: true });

      if (actsError) throw actsError;

      const actsWithScenes = await Promise.all(
        (actsData || []).map(async (act) => {
          const { data: scenesData, error: scenesError } = await supabase
            .from('scenes')
            .select('*')
            .eq('act_id', act.id)
            .order('scene_number', { ascending: true });

          if (scenesError) throw scenesError;

          return {
            ...act,
            scenes: scenesData || []
          };
        })
      );

      setActs(actsWithScenes);
    } catch (error) {
      console.error('Error loading script content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error: scriptError } = await supabase
        .from('scripts')
        .update({
          title: editedScript.title,
          episode_number: editedScript.episode_number,
          season_number: editedScript.season_number,
          theme: editedScript.theme,
          synopsis: editedScript.synopsis,
          vocabulary_words: editedScript.vocabulary_words,
          runtime_minutes: editedScript.runtime_minutes,
          status: editedScript.status
        })
        .eq('id', script.id);

      if (scriptError) throw scriptError;

      for (const act of acts) {
        const { error: actError } = await supabase
          .from('acts')
          .update({
            title: act.title,
            description: act.description,
            duration: act.duration
          })
          .eq('id', act.id);

        if (actError) throw actError;

        for (const scene of act.scenes) {
          const { error: sceneError } = await supabase
            .from('scenes')
            .update({
              title: scene.title,
              description: scene.description,
              dialogue: scene.dialogue,
              duration: scene.duration,
              claymation_notes: scene.claymation_notes
            })
            .eq('id', scene.id);

          if (sceneError) throw sceneError;
        }
      }

      onSave();
    } catch (error) {
      console.error('Error saving script:', error);
      alert('Failed to save script. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleAct = (actId: string) => {
    const newExpanded = new Set(expandedActs);
    if (newExpanded.has(actId)) {
      newExpanded.delete(actId);
    } else {
      newExpanded.add(actId);
    }
    setExpandedActs(newExpanded);
  };

  const updateAct = (actId: string, field: string, value: any) => {
    setActs(acts.map(act =>
      act.id === actId ? { ...act, [field]: value } : act
    ));
  };

  const updateScene = (actId: string, sceneId: string, field: string, value: any) => {
    setActs(acts.map(act =>
      act.id === actId
        ? {
            ...act,
            scenes: act.scenes.map((scene: any) =>
              scene.id === sceneId ? { ...scene, [field]: value } : scene
            )
          }
        : act
    ));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Edit Script</h2>
            <p className="text-sm text-gray-600">Edit script content and metadata</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-xl">×</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-scripps-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading script...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Script Metadata</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                    <input
                      type="text"
                      value={editedScript.title}
                      onChange={(e) => setEditedScript({ ...editedScript, title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Season</label>
                    <input
                      type="number"
                      value={editedScript.season_number || ''}
                      onChange={(e) => setEditedScript({ ...editedScript, season_number: e.target.value ? parseInt(e.target.value) : null })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Episode</label>
                    <input
                      type="number"
                      value={editedScript.episode_number || ''}
                      onChange={(e) => setEditedScript({ ...editedScript, episode_number: e.target.value ? parseInt(e.target.value) : null })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Runtime (minutes)</label>
                    <input
                      type="number"
                      value={editedScript.runtime_minutes || 22}
                      onChange={(e) => setEditedScript({ ...editedScript, runtime_minutes: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                    <select
                      value={editedScript.status}
                      onChange={(e) => setEditedScript({ ...editedScript, status: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                    >
                      <option value="draft">Draft</option>
                      <option value="approved">Approved</option>
                      <option value="in_production">In Production</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Theme</label>
                    <input
                      type="text"
                      value={editedScript.theme || ''}
                      onChange={(e) => setEditedScript({ ...editedScript, theme: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Synopsis</label>
                    <textarea
                      value={editedScript.synopsis || ''}
                      onChange={(e) => setEditedScript({ ...editedScript, synopsis: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Vocabulary Words</label>
                    <input
                      type="text"
                      value={editedScript.vocabulary_words.join(', ')}
                      onChange={(e) => setEditedScript({
                        ...editedScript,
                        vocabulary_words: e.target.value.split(',').map(w => w.trim()).filter(Boolean)
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                      placeholder="Comma-separated words"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Acts & Scenes</h3>
                {acts.length === 0 ? (
                  <div className="bg-gray-50 rounded-lg p-8 text-center border border-gray-200">
                    <p className="text-gray-600">No acts or scenes found for this script.</p>
                  </div>
                ) : (
                  acts.map((act) => (
                    <div key={act.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                      <div
                        className="bg-gray-50 p-4 cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => toggleAct(act.id)}
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-gray-900">Act {act.act_number}: {act.title}</h4>
                          <span className="text-gray-600">{expandedActs.has(act.id) ? '−' : '+'}</span>
                        </div>
                      </div>

                      {expandedActs.has(act.id) && (
                        <div className="p-4 space-y-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Act Title</label>
                            <input
                              type="text"
                              value={act.title}
                              onChange={(e) => updateAct(act.id, 'title', e.target.value)}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                            <textarea
                              value={act.description || ''}
                              onChange={(e) => updateAct(act.id, 'description', e.target.value)}
                              rows={2}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                            />
                          </div>

                          <div className="space-y-3">
                            <h5 className="font-semibold text-gray-900">Scenes</h5>
                            {act.scenes.map((scene: any) => (
                              <div key={scene.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="space-y-3">
                                  <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                      Scene {scene.scene_number} Title
                                    </label>
                                    <input
                                      type="text"
                                      value={scene.title}
                                      onChange={(e) => updateScene(act.id, scene.id, 'title', e.target.value)}
                                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                                    <textarea
                                      value={scene.description || ''}
                                      onChange={(e) => updateScene(act.id, scene.id, 'description', e.target.value)}
                                      rows={2}
                                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                      Dialogue (JSON format)
                                    </label>
                                    <textarea
                                      value={JSON.stringify(scene.dialogue, null, 2)}
                                      onChange={(e) => {
                                        try {
                                          const parsed = JSON.parse(e.target.value);
                                          updateScene(act.id, scene.id, 'dialogue', parsed);
                                        } catch (err) {
                                          // Invalid JSON, don't update
                                        }
                                      }}
                                      rows={6}
                                      className="w-full px-3 py-2 text-xs font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                      Claymation Notes
                                    </label>
                                    <textarea
                                      value={scene.claymation_notes || ''}
                                      onChange={(e) => updateScene(act.id, scene.id, 'claymation_notes', e.target.value)}
                                      rows={2}
                                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-scripps-blue focus:border-transparent"
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 flex justify-end gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
