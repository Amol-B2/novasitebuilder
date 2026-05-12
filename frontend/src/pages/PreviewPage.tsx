import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projectApi, type SectionResponse } from '../lib/api';
import type { ProjectSection, SectionContent, SectionType, ThemeConfig } from '../lib/types';
import SectionRenderer from '../components/SectionRenderer';
import { Sparkles, ArrowLeft, CreditCard as Edit, Monitor, Smartphone } from 'lucide-react';

function parseTheme(themeStr: string): ThemeConfig {
  try { return JSON.parse(themeStr); } catch {
    return { primaryColor: '#2563eb', secondaryColor: '#1e40af', accentColor: '#f59e0b', backgroundColor: '#ffffff', textColor: '#1f2937', fontFamily: 'Inter', borderRadius: '8' };
  }
}

export default function PreviewPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const [businessName, setBusinessName] = useState('');
  const [theme, setTheme] = useState<ThemeConfig>(parseTheme(''));
  const [sections, setSections] = useState<ProjectSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const loadProject = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const data = await projectApi.get(projectId);
      setBusinessName(data.businessName || data.name);
      setTheme(parseTheme(data.theme));
      const mapped = (data.sections || [])
        .filter((s: SectionResponse) => s.isVisible)
        .map((s: SectionResponse) => {
          let parsedContent: SectionContent;
          try { parsedContent = typeof s.content === 'string' ? JSON.parse(s.content) : s.content; } catch { parsedContent = {}; }
          return {
            id: s.id,
            project_id: s.projectId,
            section_type: s.sectionType as SectionType,
            section_order: s.sectionOrder,
            content: parsedContent,
            is_visible: s.isVisible,
            created_at: '',
            updated_at: '',
          } as ProjectSection;
        })
        .sort((a: ProjectSection, b: ProjectSection) => a.section_order - b.section_order);
      setSections(mapped);
    } catch { /* not found */ }
    setLoading(false);
  }, [projectId]);

  useEffect(() => { loadProject(); }, [loadProject]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 h-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(`/editor/${projectId}`)} className="p-1.5 text-gray-500 hover:text-gray-900 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-400 rounded flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-900">{businessName}</span>
              <span className="text-xs text-gray-400">Preview</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
              <button onClick={() => setViewport('desktop')} className={`p-1.5 rounded-md transition-colors ${viewport === 'desktop' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
                <Monitor className="w-4 h-4" />
              </button>
              <button onClick={() => setViewport('mobile')} className={`p-1.5 rounded-md transition-colors ${viewport === 'mobile' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
            <Link to={`/editor/${projectId}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium text-white transition-colors">
              <Edit className="w-3.5 h-3.5" />Edit
            </Link>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-200 flex justify-center">
        <div className={`bg-white shadow-xl transition-all ${viewport === 'mobile' ? 'w-full max-w-sm' : 'w-full'}`} style={{ fontFamily: theme.fontFamily }}>
          {sections.map((section) => (
            <SectionRenderer key={section.id} section={section} theme={theme} isEditing={false} />
          ))}
          <footer className="py-8 px-6 text-center" style={{ backgroundColor: theme.textColor, color: theme.backgroundColor }}>
            <p className="text-sm opacity-70">&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</p>
            <p className="text-xs opacity-40 mt-1">Built with Novasitebuilder</p>
          </footer>
        </div>
      </div>
    </div>
  );
}
