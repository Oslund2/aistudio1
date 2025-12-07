import { useState, useEffect } from 'react';
import { Play, Plus, Clock, CheckCircle, AlertCircle, TrendingUp, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';

type Episode = Database['public']['Tables']['episodes']['Row'];

interface EpisodesProps {
  seriesId: string | null;
  onNavigate: (view: string) => void;
}

export function Episodes({ seriesId, onNavigate }: EpisodesProps) {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    episode: Episode | null;
    relatedItems: { label: string; count: number }[];
  }>({
    isOpen: false,
    episode: null,
    relatedItems: [],
  });

  useEffect(() => {
    loadEpisodes();
  }, [seriesId]);

  const loadEpisodes = async () => {
    try {
      let query = supabase.from('episodes').select('*').order('created_at', { ascending: false });

      if (seriesId) {
        query = query.eq('series_id', seriesId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setEpisodes(data || []);
    } catch (error) {
      console.error('Error loading episodes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'review':
        return 'bg-scripps-blue';
      case 'assembly':
      case 'video':
      case 'voice':
      case 'assets':
        return 'bg-scripps-yellow';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'planning':
      case 'script':
        return <Clock className="w-5 h-5 text-gray-600" />;
      default:
        return <TrendingUp className="w-5 h-5 text-scripps-blue" />;
    }
  };

  const handleDeleteClick = async (episode: Episode) => {
    const relatedItems: { label: string; count: number }[] = [];

    try {
      const { count: assetCount } = await supabase
        .from('assets')
        .select('*', { count: 'exact', head: true })
        .eq('episode_id', episode.id);

      if (assetCount) {
        relatedItems.push({ label: 'Related Assets', count: assetCount });
      }
    } catch (error) {
      console.error('Error checking related items:', error);
    }

    setDeleteModal({
      isOpen: true,
      episode,
      relatedItems,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.episode) return;

    const { error } = await supabase
      .from('episodes')
      .delete()
      .eq('id', deleteModal.episode.id);

    if (error) {
      console.error('Error deleting episode:', error);
      throw error;
    }

    setEpisodes((prev) => prev.filter((e) => e.id !== deleteModal.episode!.id));
    setDeleteModal({ isOpen: false, episode: null, relatedItems: [] });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-scripps-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading episodes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Episodes</h1>
            <p className="text-gray-600">Track and manage episode production</p>
          </div>
          <button
            onClick={() => onNavigate('ai-studio')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white rounded-lg hover:shadow-lg transition-all font-medium"
          >
            <Plus className="w-5 h-5" />
            New Episode
          </button>
        </div>

        {episodes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Play className="w-8 h-8 text-scripps-blue" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No episodes yet</h3>
            <p className="text-gray-600 mb-6">Start by creating a script to produce your first episode</p>
            <button
              onClick={() => onNavigate('ai-studio')}
              className="px-6 py-3 bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Create First Episode
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {episodes.map((episode) => (
              <div
                key={episode.id}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 p-6"
              >
                <div className="flex items-start gap-6">
                  <div className="w-40 h-24 bg-gradient-to-br from-scripps-blue to-scripps-light-blue rounded-lg flex items-center justify-center flex-shrink-0">
                    {episode.final_video_url ? (
                      <Play className="w-12 h-12 text-white" />
                    ) : (
                      <div className="text-white text-center">
                        <div className="text-2xl font-bold">{episode.progress_percentage}%</div>
                        <div className="text-xs">In Progress</div>
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{episode.title}</h3>
                        <div className="flex items-center gap-3">
                          {getStatusIcon(episode.status)}
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {episode.status.replace('_', ' ')}
                          </span>
                          <span className="text-sm text-gray-500">
                            {new Date(episode.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {episode.estimated_cost && (
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Estimated Cost</div>
                          <div className="text-lg font-bold text-gray-900">
                            ${episode.estimated_cost.toFixed(2)}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">Production Progress</span>
                        <span className="font-medium text-gray-900">{episode.progress_percentage}%</span>
                      </div>
                      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getStatusColor(episode.status)} transition-all rounded-full`}
                          style={{ width: `${episode.progress_percentage}%` }}
                        />
                      </div>
                    </div>

                    {episode.production_notes && (
                      <p className="text-sm text-gray-700">{episode.production_notes}</p>
                    )}

                    {episode.completed_at && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-green-700">
                        <CheckCircle className="w-4 h-4" />
                        Completed on {new Date(episode.completed_at).toLocaleDateString()}
                      </div>
                    )}

                    <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end">
                      <button
                        onClick={() => handleDeleteClick(episode)}
                        className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Episode
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, episode: null, relatedItems: [] })}
        onConfirm={handleDeleteConfirm}
        entityType="Episode"
        entityName={deleteModal.episode?.title || ''}
        relatedItems={deleteModal.relatedItems}
        warningMessage={
          deleteModal.episode?.status === 'completed'
            ? 'This is a completed episode. All production data and final video will be permanently deleted.'
            : `This episode is currently in ${deleteModal.episode?.status} status. All progress will be lost.`
        }
      />
    </div>
  );
}
