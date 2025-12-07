import { useState, useEffect } from 'react';
import { Plus, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Logo } from './Logo';

interface DashboardProps {
  seriesId: string | null;
  onNavigate: (view: string) => void;
}

interface Stats {
  charactersCount: number;
  scriptsCount: number;
  episodesCount: number;
  assetsCount: number;
}

export function Dashboard({ seriesId, onNavigate }: DashboardProps) {
  const [stats, setStats] = useState<Stats>({
    charactersCount: 0,
    scriptsCount: 0,
    episodesCount: 0,
    assetsCount: 0,
  });
  const [recentEpisodes, setRecentEpisodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [seriesId]);

  const loadDashboardData = async () => {
    try {
      let charactersQuery = supabase.from('characters').select('id', { count: 'exact', head: true });
      let scriptsQuery = supabase.from('scripts').select('id', { count: 'exact', head: true });
      let episodesQuery = supabase.from('episodes').select('id', { count: 'exact', head: true });
      let assetsQuery = supabase.from('assets').select('id', { count: 'exact', head: true });
      let recentEpisodesQuery = supabase
        .from('episodes')
        .select('id, title, status, progress_percentage, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      if (seriesId) {
        charactersQuery = charactersQuery.eq('series_id', seriesId);
        scriptsQuery = scriptsQuery.eq('series_id', seriesId);
        episodesQuery = episodesQuery.eq('series_id', seriesId);
        assetsQuery = assetsQuery.eq('series_id', seriesId);
        recentEpisodesQuery = recentEpisodesQuery.eq('series_id', seriesId);
      }

      const [charactersRes, scriptsRes, episodesRes, assetsRes, recentEpisodesRes] = await Promise.all([
        charactersQuery,
        scriptsQuery,
        episodesQuery,
        assetsQuery,
        recentEpisodesQuery,
      ]);

      setStats({
        charactersCount: charactersRes.count || 0,
        scriptsCount: scriptsRes.count || 0,
        episodesCount: episodesRes.count || 0,
        assetsCount: assetsRes.count || 0,
      });

      setRecentEpisodes(recentEpisodesRes.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Characters',
      value: stats.charactersCount,
      icon: '🎭',
      color: 'from-scripps-blue to-scripps-light-blue',
      onClick: () => onNavigate('characters'),
    },
    {
      label: 'Scripts',
      value: stats.scriptsCount,
      icon: '📝',
      color: 'from-scripps-navy to-scripps-blue',
      onClick: () => onNavigate('scripts'),
    },
    {
      label: 'Episodes',
      value: stats.episodesCount,
      icon: '🎬',
      color: 'from-scripps-light-blue to-blue-400',
      onClick: () => onNavigate('episodes'),
    },
    {
      label: 'Assets',
      value: stats.assetsCount,
      icon: '🎨',
      color: 'from-scripps-yellow to-yellow-400',
      onClick: () => onNavigate('assets'),
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'planning':
      case 'script':
        return <Clock className="w-5 h-5 text-blue-600" />;
      default:
        return <TrendingUp className="w-5 h-5 text-amber-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'planning':
      case 'script':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-scripps-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center gap-6">
          <Logo size="large" />
          <div>
            <h1 className="text-4xl font-bold text-scripps-navy mb-2">Spelling Bee Animation Studio</h1>
            <p className="text-lg text-gray-600">AI-Powered Animation Production</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card) => (
            <button
              key={card.label}
              onClick={card.onClick}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-6 text-left group border border-gray-200 hover:border-scripps-light-blue"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center text-2xl shadow-md`}>
                  {card.icon}
                </div>
                <TrendingUp className="w-5 h-5 text-gray-400 group-hover:text-scripps-blue transition-colors" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{card.value}</div>
              <div className="text-sm font-medium text-gray-600">{card.label}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Episodes</h2>
              <button
                onClick={() => onNavigate('episodes')}
                className="text-sm font-medium text-scripps-blue hover:text-scripps-navy"
              >
                View all
              </button>
            </div>

            {recentEpisodes.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 mb-4">No episodes yet</p>
                <button
                  onClick={() => onNavigate('scripts')}
                  className="px-4 py-2 bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white rounded-lg hover:shadow-lg transition-all font-medium"
                >
                  Create Your First Script
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentEpisodes.map((episode) => (
                  <div
                    key={episode.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-200"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {getStatusIcon(episode.status)}
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{episode.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(episode.status)}`}>
                            {episode.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(episode.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{episode.progress_percentage}%</div>
                      <div className="w-24 h-2 bg-gray-200 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-scripps-blue to-scripps-light-blue rounded-full transition-all"
                          style={{ width: `${episode.progress_percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
            <div className="space-y-3">
              <button
                onClick={() => onNavigate('characters')}
                className="w-full flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r from-scripps-blue to-scripps-light-blue text-white hover:shadow-lg transition-all text-left"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">New Character</span>
              </button>

              <button
                onClick={() => onNavigate('ai-studio')}
                className="w-full flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r from-scripps-navy to-scripps-blue text-white hover:shadow-lg transition-all text-left"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Generate Script</span>
              </button>

              <button
                onClick={() => onNavigate('assets')}
                className="w-full flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r from-scripps-yellow to-yellow-400 text-gray-900 hover:shadow-lg transition-all text-left"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Create Asset</span>
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Scripps Spelling Bee Series</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Create engaging claymation episodes featuring spelling bee adventures. Use AI to generate scripts, characters, and animations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
