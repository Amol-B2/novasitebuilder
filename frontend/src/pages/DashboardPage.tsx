import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { projectApi } from '../lib/api';
import { Sparkles, Plus, Globe, Clock, Trash2, ArrowRight, LogOut } from 'lucide-react';

interface ProjectItem {
  id: string;
  name: string;
  businessName: string;
  industry: string;
  status: string;
  theme: string;
  createdAt: string;
  updatedAt: string;
}

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await projectApi.list();
      setProjects(data);
    } catch {
      // Not authenticated or API error
    }
    setLoading(false);
  };

  const deleteProject = async (id: string) => {
    if (!confirm('Delete this project? This cannot be undone.')) return;
    try {
      await projectApi.delete(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch {
      // ignore
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const parseTheme = (themeStr: string) => {
    try {
      return JSON.parse(themeStr);
    } catch {
      return { primaryColor: '#2563eb', secondaryColor: '#1e40af' };
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">Novasitebuilder</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden sm:block">{user?.email}</span>
            <button
              onClick={signOut}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Your Projects</h1>
            <p className="text-gray-400 mt-1">Create and manage your AI-generated websites</p>
          </div>
          <Link
            to="/generator"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25"
          >
            <Plus className="w-4 h-4" />
            New Project
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-gray-800 rounded-2xl">
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Globe className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
            <p className="text-gray-400 mb-6">Create your first AI-powered website</p>
            <Link
              to="/generator"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4" />
              Create Project
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => {
              const theme = parseTheme(project.theme);
              return (
                <div
                  key={project.id}
                  className="group bg-gray-900/50 border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-all"
                >
                  <div
                    className="h-40 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primaryColor || '#2563eb'}22, ${theme.secondaryColor || '#1e40af'}11)`,
                    }}
                  >
                    <div className="text-center">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2"
                        style={{ backgroundColor: `${theme.primaryColor || '#2563eb'}33` }}
                      >
                        <Globe className="w-6 h-6" style={{ color: theme.primaryColor || '#60a5fa' }} />
                      </div>
                      <p className="text-sm font-medium text-gray-300">{project.businessName || project.name}</p>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          project.status === 'published'
                            ? 'bg-green-500/20 text-green-400'
                            : project.status === 'generated'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-semibold text-lg mb-1 truncate">
                      {project.businessName || project.name || 'Untitled Project'}
                    </h3>
                    {project.industry && (
                      <p className="text-sm text-gray-400 mb-3">{project.industry}</p>
                    )}
                    <div className="flex items-center gap-1 text-xs text-gray-500 mb-4">
                      <Clock className="w-3 h-3" />
                      {formatDate(project.updatedAt)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/editor/${project.id}`}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
                      >
                        Edit
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to={`/preview/${project.id}`}
                        className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-medium transition-colors"
                      >
                        Preview
                      </Link>
                      <button
                        onClick={() => deleteProject(project.id)}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
