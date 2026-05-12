import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { projectApi, imageApi } from '../lib/api';
import type { ProjectSection, ThemeConfig, SectionContent } from '../lib/types';
import SectionRenderer from '../components/SectionRenderer';
import {
  Sparkles, ArrowLeft, Save, Eye, Loader2, Trash2,
  ChevronUp, ChevronDown, EyeOff, Plus, Palette,
  Monitor, Smartphone, X, Wand2, Image, Download,
} from 'lucide-react';

const SECTION_TYPES = [
  { value: 'hero', label: 'Hero' },
  { value: 'about', label: 'About' },
  { value: 'services', label: 'Services' },
  { value: 'testimonials', label: 'Testimonials' },
  { value: 'faq', label: 'FAQ' },
  { value: 'cta', label: 'Call to Action' },
  { value: 'contact', label: 'Contact' },
  { value: 'seo', label: 'SEO' },
];

interface ProjectData {
  id: string;
  name: string;
  businessName: string;
  industry: string;
  services: string[];
  targetAudience: string;
  toneStyle: string;
  status: string;
  theme: string;
  sections: SectionData[];
}

interface SectionData {
  id: string;
  projectId: string;
  sectionType: string;
  sectionOrder: number;
  content: string;
  isVisible: boolean;
}

function parseTheme(themeStr: string): ThemeConfig {
  try {
    return JSON.parse(themeStr);
  } catch {
    return {
      primaryColor: '#2563eb', secondaryColor: '#1e40af', accentColor: '#f59e0b',
      backgroundColor: '#ffffff', textColor: '#1f2937', fontFamily: 'Inter', borderRadius: '8',
    };
  }
}

function toProjectSection(sd: SectionData): ProjectSection {
  let parsedContent: SectionContent;
  try {
    parsedContent = typeof sd.content === 'string' ? JSON.parse(sd.content) : sd.content;
  } catch {
    parsedContent = { title: 'New Section' };
  }
  return {
    id: sd.id,
    project_id: sd.projectId,
    section_type: sd.sectionType as ProjectSection['section_type'],
    section_order: sd.sectionOrder,
    content: parsedContent,
    is_visible: sd.isVisible,
    created_at: '',
    updated_at: '',
  };
}

export default function EditorPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<ProjectData | null>(null);
  const [theme, setTheme] = useState<ThemeConfig>(parseTheme(''));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [localSections, setLocalSections] = useState<ProjectSection[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageType, setImageType] = useState('hero');
  const [selectedServiceIndex, setSelectedServiceIndex] = useState(0);
  const [exporting, setExporting] = useState(false);

  const loadProject = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const data = await projectApi.get(projectId);
      setProject(data);
      setTheme(parseTheme(data.theme));
      const sections = (data.sections || []).map(toProjectSection);
      setLocalSections(sections);
    } catch {
      // Not found or unauthorized
    }
    setLoading(false);
  }, [projectId]);

  useEffect(() => { loadProject(); }, [loadProject]);

  const handleContentChange = (sectionId: string, newContent: SectionContent) => {
    setLocalSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, content: newContent } : s))
    );
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!projectId || !project) return;
    setSaving(true);
    try {
      for (const section of localSections) {
        await projectApi.updateSection(section.id, {
          content: JSON.stringify(section.content),
          isVisible: section.is_visible,
          sectionOrder: section.section_order,
        });
      }
      await projectApi.updateTheme(projectId, JSON.stringify(theme));
      setHasChanges(false);
    } catch {
      // Save failed
    }
    setSaving(false);
  };

  const handleRegenerate = async (sectionType: string) => {
    if (!projectId) return;
    setRegenerating(sectionType);
    try {
      const result = await projectApi.regenerateSection(projectId, sectionType);
      const newSection = toProjectSection(result);
      setLocalSections((prev) =>
        prev.map((s) => (s.section_type === sectionType ? newSection : s))
      );
      setHasChanges(true);
    } catch {
      // Regeneration failed
    }
    setRegenerating(null);
  };

  const toggleVisibility = (sectionId: string) => {
    setLocalSections((prev) =>
      prev.map((s) => (s.id === sectionId ? { ...s, is_visible: !s.is_visible } : s))
    );
    setHasChanges(true);
  };

  const moveSection = (sectionId: string, direction: 'up' | 'down') => {
    setLocalSections((prev) => {
      const idx = prev.findIndex((s) => s.id === sectionId);
      if (idx < 0) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= prev.length) return prev;
      const updated = [...prev];
      [updated[idx], updated[swapIdx]] = [updated[swapIdx], updated[idx]];
      return updated.map((s, i) => ({ ...s, section_order: i }));
    });
    setHasChanges(true);
  };

  const deleteSection = async (sectionId: string) => {
    if (!confirm('Delete this section?')) return;
    try {
      await projectApi.deleteSection(sectionId);
      setLocalSections((prev) => prev.filter((s) => s.id !== sectionId));
      setHasChanges(true);
    } catch { /* ignore */ }
  };

  const addSection = async (sectionType: string) => {
    if (!projectId) return;
    setShowAddSection(false);
    try {
      const result = await projectApi.addSection(projectId, sectionType);
      const newSection = toProjectSection(result);
      setLocalSections((prev) => [...prev, newSection]);
    } catch { /* ignore */ }
  };

  const updateTheme = (field: keyof ThemeConfig, value: string) => {
    setTheme((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleGenerateImage = async () => {
    if (!projectId || !imagePrompt.trim()) return;
    setGeneratingImage(true);
    try {
      const { imageUrl } = await imageApi.generate(projectId, imagePrompt, imageType);
      if (imageType === 'hero') {
        const heroSection = localSections.find((s) => s.section_type === 'hero');
        if (heroSection) {
          handleContentChange(heroSection.id, { ...heroSection.content, background_image: imageUrl });
        }
      } else if (imageType === 'about') {
        const aboutSection = localSections.find((s) => s.section_type === 'about');
        if (aboutSection) {
          handleContentChange(aboutSection.id, { ...aboutSection.content, image: imageUrl });
        }
      } else if (imageType === 'service') {
        const servicesSection = localSections.find((s) => s.section_type === 'services');
        if (servicesSection) {
          const content = servicesSection.content as { services?: Array<Record<string, unknown>> };
          const services = [...(content.services || [])];
          if (services.length > 0) {
            const idx = Math.min(selectedServiceIndex, services.length - 1);
            services[idx] = { ...services[idx], image: imageUrl };
            handleContentChange(servicesSection.id, { ...servicesSection.content, services });
          }
        }
      } else if (imageType === 'banner') {
        const ctaSection = localSections.find((s) => s.section_type === 'cta');
        if (ctaSection) {
          handleContentChange(ctaSection.id, { ...ctaSection.content, background_image: imageUrl });
        }
      } else if (imageType === 'logo') {
        const heroSection = localSections.find((s) => s.section_type === 'hero');
        if (heroSection) {
          handleContentChange(heroSection.id, { ...heroSection.content, logo_url: imageUrl });
        }
      }
      setShowImageModal(false);
      setImagePrompt('');
    } catch { /* ignore */ }
    setGeneratingImage(false);
  };

  const handleExport = async () => {
    if (!project) return;
    setExporting(true);
    try {
      const visible = localSections.filter((s) => s.is_visible);
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${project.businessName}</title>
  <link href="https://fonts.googleapis.com/css2?family=${theme.fontFamily.replace(' ', '+')}:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: '${theme.fontFamily}', sans-serif; color: ${theme.textColor}; }
    .hero { position: relative; min-height: 500px; display: flex; align-items: center; justify-content: center; text-align: center; color: white; padding: 80px 24px; }
    .hero-bg { position: absolute; inset: 0; background-size: cover; background-position: center; }
    .hero-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.5); }
    .hero-content { position: relative; z-index: 1; max-width: 800px; }
    .hero h1 { font-size: 3rem; font-weight: 700; margin-bottom: 24px; line-height: 1.1; }
    .hero p { font-size: 1.25rem; opacity: 0.9; margin-bottom: 32px; }
    .hero a { display: inline-block; padding: 12px 32px; background: ${theme.accentColor}; color: white; text-decoration: none; border-radius: ${theme.borderRadius}px; font-weight: 600; }
    section { padding: 80px 24px; }
    .container { max-width: 1200px; margin: 0 auto; }
    h2 { font-size: 2rem; font-weight: 700; margin-bottom: 16px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    .card { padding: 24px; border: 1px solid ${theme.primaryColor}20; border-radius: ${theme.borderRadius}px; background: white; }
    .card h3 { font-size: 1.125rem; font-weight: 600; margin-bottom: 8px; }
    .card p { font-size: 0.875rem; opacity: 0.7; line-height: 1.6; }
    .faq-item { border: 1px solid ${theme.primaryColor}20; border-radius: ${theme.borderRadius}px; margin-bottom: 12px; overflow: hidden; }
    .faq-q { padding: 16px; font-weight: 600; }
    .faq-a { padding: 0 16px 16px; font-size: 0.875rem; opacity: 0.7; }
    .cta { background: ${theme.primaryColor}; color: white; text-align: center; }
    .cta h2 { color: white; }
    .cta p { opacity: 0.9; margin-bottom: 32px; }
    .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .contact-item { display: flex; align-items: flex-start; gap: 16px; padding: 20px; border: 1px solid ${theme.primaryColor}15; border-radius: ${theme.borderRadius}px; }
    .contact-label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: ${theme.primaryColor}; margin-bottom: 4px; }
    .contact-value { font-size: 0.875rem; }
    footer { padding: 32px 24px; text-align: center; background: ${theme.textColor}; color: ${theme.backgroundColor}; }
    footer p { opacity: 0.7; font-size: 0.875rem; }
    @media (max-width: 768px) { .grid-2, .grid-3, .contact-grid { grid-template-columns: 1fr; } .hero h1 { font-size: 2rem; } }
  </style>
</head>
<body>
${visible.map((s) => {
  const c = s.content as Record<string, unknown>;
  switch (s.section_type) {
    case 'hero': return `<div class="hero"><div class="hero-bg" style="background-image:url(${c.background_image || ''})"></div><div class="hero-overlay"></div><div class="hero-content">${c.logo_url ? `<img src="${c.logo_url}" alt="" style="width:80px;height:80px;object-fit:contain;border-radius:${theme.borderRadius}px;background:white;padding:8px;margin:0 auto 24px;display:block">` : ''}<h1>${c.headline || ''}</h1><p>${c.subheadline || ''}</p><a href="${c.cta_link || '#'}">${c.cta_text || 'Get Started'}</a></div></div>`;
    case 'about': return `<section><div class="container"><div class="grid-2"><div><h2>${c.title || ''}</h2><p style="opacity:0.8;line-height:1.8;margin-bottom:24px">${c.description || ''}</p><blockquote style="font-style:italic;border-left:4px solid ${theme.primaryColor};padding-left:16px;color:${theme.primaryColor}">${c.mission_statement || ''}</blockquote></div>${c.image ? `<img src="${c.image}" alt="${c.title}" style="border-radius:${theme.borderRadius}px;width:100%;height:320px;object-fit:cover">` : ''}</div></div></section>`;
    case 'services': return `<section style="background:${theme.primaryColor}08"><div class="container" style="text-align:center"><h2>${c.title || ''}</h2><p style="opacity:0.7;margin-bottom:48px">${c.subtitle || ''}</p><div class="grid-3">${(c.services as Array<{name:string;description:string;image?:string}>)?.map((svc) => `<div class="card">${svc.image ? `<img src="${svc.image}" alt="${svc.name}" style="width:100%;height:160px;object-fit:cover;border-radius:${theme.borderRadius}px;margin-bottom:16px">` : ''}<h3>${svc.name}</h3><p>${svc.description}</p></div>`).join('') || ''}</div></div></section>`;
    case 'faq': return `<section><div class="container" style="max-width:768px;text-align:center"><h2>${c.title || ''}</h2><p style="opacity:0.7;margin-bottom:48px">${c.subtitle || ''}</p>${(c.faqs as Array<{question:string;answer:string}>)?.map((f) => `<div class="faq-item"><div class="faq-q">${f.question}</div><div class="faq-a">${f.answer}</div></div>`).join('') || ''}</div></section>`;
    case 'cta': return `<section class="cta"><div class="container" style="position:relative;z-index:1"><h2>${c.headline || ''}</h2><p>${c.description || ''}</p><a href="${c.button_link || '#'}" style="display:inline-block;padding:12px 32px;background:${theme.accentColor};color:white;text-decoration:none;border-radius:${theme.borderRadius}px;font-weight:600">${c.button_text || 'Get Started'}</a></div></section>`;
    case 'contact': return `<section><div class="container" style="text-align:center"><h2>${c.title || ''}</h2><p style="opacity:0.7;margin-bottom:48px">${c.subtitle || ''}</p><div class="contact-grid"><div class="contact-item"><div><div class="contact-label">Email</div><div class="contact-value">${c.email || ''}</div></div></div><div class="contact-item"><div><div class="contact-label">Phone</div><div class="contact-value">${c.phone || ''}</div></div></div><div class="contact-item"><div><div class="contact-label">Address</div><div class="contact-value">${c.address || ''}</div></div></div><div class="contact-item"><div><div class="contact-label">Hours</div><div class="contact-value">${c.business_hours || ''}</div></div></div></div></div></section>`;
    default: return '';
  }
}).join('\n')}
<footer><p>&copy; ${new Date().getFullYear()} ${project.businessName}. All rights reserved.</p><p style="opacity:0.4;margin-top:4px;font-size:0.75rem">Built with Novasitebuilder</p></footer>
</body>
</html>`;
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.businessName.toLowerCase().replace(/\s+/g, '-')}-website.html`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        Project not found
      </div>
    );
  }

  const visibleSections = localSections.filter((s) => s.is_visible);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Top toolbar */}
      <div className="border-b border-gray-800/50 bg-gray-950/95 backdrop-blur-xl sticky top-0 z-50">
        <div className="px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2 text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-bold tracking-tight hidden sm:block">
                {project.businessName || project.name}
              </span>
            </div>
            {hasChanges && (
              <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">Unsaved</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-gray-800 rounded-lg p-0.5">
              <button onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded-md transition-colors ${previewMode === 'desktop' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}>
                <Monitor className="w-4 h-4" />
              </button>
              <button onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded-md transition-colors ${previewMode === 'mobile' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}>
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button onClick={() => setShowThemePanel(!showThemePanel)} className={`p-2 rounded-lg transition-colors ${showThemePanel ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              <Palette className="w-4 h-4" />
            </button>
            <button onClick={() => setShowAddSection(!showAddSection)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
              <Plus className="w-4 h-4" />
            </button>
            <button onClick={() => setShowImageModal(true)} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors" title="Generate Image">
              <Image className="w-4 h-4" />
            </button>
            <button onClick={handleExport} disabled={exporting} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors" title="Export HTML">
              <Download className="w-4 h-4" />
            </button>
            <Link to={`/preview/${projectId}`} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
              <Eye className="w-4 h-4" />
            </Link>
            <button onClick={handleSave} disabled={saving || !hasChanges} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-all">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Theme panel */}
        {showThemePanel && (
          <div className="w-72 border-r border-gray-800 bg-gray-900/50 overflow-y-auto flex-shrink-0">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm">Theme Settings</h3>
                <button onClick={() => setShowThemePanel(false)} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-4">
                {[
                  { key: 'primaryColor', label: 'Primary Color' },
                  { key: 'secondaryColor', label: 'Secondary Color' },
                  { key: 'accentColor', label: 'Accent Color' },
                  { key: 'backgroundColor', label: 'Background' },
                  { key: 'textColor', label: 'Text Color' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-xs text-gray-400 mb-1">{label}</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={theme[key as keyof ThemeConfig] as string} onChange={(e) => updateTheme(key as keyof ThemeConfig, e.target.value)} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                      <input type="text" value={theme[key as keyof ThemeConfig] as string} onChange={(e) => updateTheme(key as keyof ThemeConfig, e.target.value)} className="flex-1 px-2 py-1.5 bg-gray-800 border border-gray-700 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    </div>
                  </div>
                ))}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Font Family</label>
                  <select value={theme.fontFamily} onChange={(e) => updateTheme('fontFamily', e.target.value)} className="w-full px-2 py-1.5 bg-gray-800 border border-gray-700 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500">
                    {['Inter', 'Poppins', 'Nunito', 'Montserrat', 'Playfair Display', 'Roboto', 'Open Sans'].map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Border Radius</label>
                  <input type="range" min="0" max="24" value={theme.borderRadius} onChange={(e) => updateTheme('borderRadius', e.target.value)} className="w-full" />
                  <span className="text-xs text-gray-500">{theme.borderRadius}px</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add section panel */}
        {showAddSection && (
          <div className="w-64 border-r border-gray-800 bg-gray-900/50 overflow-y-auto flex-shrink-0">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm">Add Section</h3>
                <button onClick={() => setShowAddSection(false)} className="text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-2">
                {SECTION_TYPES.filter((st) => !localSections.some((s) => s.section_type === st.value)).map((st) => (
                  <button key={st.value} onClick={() => addSection(st.value)} className="w-full flex items-center gap-2 px-3 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm transition-colors text-left">
                    <Plus className="w-4 h-4 text-blue-400" />{st.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Main editor area */}
        <div className="flex-1 overflow-y-auto">
          <div className={`mx-auto transition-all ${previewMode === 'mobile' ? 'max-w-sm' : 'max-w-full'}`} style={{ fontFamily: theme.fontFamily }}>
            {visibleSections.map((section) => (
              <div key={section.id} className="relative group/section">
                <div className="absolute top-2 right-2 z-20 flex items-center gap-1 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <button onClick={() => handleRegenerate(section.section_type)} disabled={regenerating === section.section_type} className="p-1.5 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg text-blue-400 hover:text-blue-300 transition-colors" title="Regenerate with AI">
                    {regenerating === section.section_type ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => moveSection(section.id, 'up')} className="p-1.5 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors" title="Move up">
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => moveSection(section.id, 'down')} className="p-1.5 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors" title="Move down">
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => toggleVisibility(section.id)} className="p-1.5 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors" title="Toggle visibility">
                    <EyeOff className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteSection(section.id)} className="p-1.5 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded-lg text-red-400 hover:text-red-300 transition-colors" title="Delete section">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="absolute top-2 left-2 z-20 opacity-0 group-hover/section:opacity-100 transition-opacity">
                  <span className="px-2 py-1 bg-gray-900/90 backdrop-blur-sm border border-gray-700 rounded text-xs text-gray-400 capitalize">{section.section_type}</span>
                </div>
                <SectionRenderer section={section} theme={theme} isEditing={true} onContentChange={(content) => handleContentChange(section.id, content)} />
              </div>
            ))}
            {visibleSections.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <EyeOff className="w-12 h-12 mb-4" />
                <p className="text-lg font-medium mb-2">No visible sections</p>
                <p className="text-sm">Toggle sections visible or add new ones</p>
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-56 border-l border-gray-800 bg-gray-900/50 overflow-y-auto flex-shrink-0 hidden lg:block">
          <div className="p-4">
            <h3 className="font-semibold text-sm mb-3">Sections</h3>
            <div className="space-y-1">
              {localSections.map((section) => (
                <div key={section.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${section.is_visible ? 'bg-gray-800 text-white' : 'bg-gray-800/50 text-gray-500 line-through'}`}>
                  <span className="capitalize flex-1 truncate">{section.section_type}</span>
                  <button onClick={() => toggleVisibility(section.id)} className="text-gray-500 hover:text-white">
                    {section.is_visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Image Generation Modal */}
      {showImageModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-lg">Generate Image</h3>
              <button onClick={() => setShowImageModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Image Type</label>
                <select value={imageType} onChange={(e) => setImageType(e.target.value)} className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="hero">Hero Banner</option>
                  <option value="about">About Image</option>
                  <option value="service">Service Image</option>
                  <option value="logo">Logo</option>
                  <option value="banner">Banner</option>
                </select>
              </div>
              {imageType === 'service' && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Service Card</label>
                  <select
                    value={selectedServiceIndex}
                    onChange={(e) => setSelectedServiceIndex(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {((localSections.find((s) => s.section_type === 'services')?.content as { services?: Array<{ name?: string }> } | undefined)?.services || [])
                      .map((service, idx) => (
                        <option key={idx} value={idx}>{service.name || `Service ${idx + 1}`}</option>
                      ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Description</label>
                <textarea value={imagePrompt} onChange={(e) => setImagePrompt(e.target.value)} className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" rows={3} placeholder="Describe the image you want to generate..." />
              </div>
              <button onClick={handleGenerateImage} disabled={generatingImage || !imagePrompt.trim()} className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2">
                {generatingImage ? <><Loader2 className="w-4 h-4 animate-spin" />Generating...</> : <><Wand2 className="w-4 h-4" />Generate Image</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
