import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../lib/api';
import { Sparkles, ArrowLeft, Loader2, X, Plus } from 'lucide-react';

const INDUSTRIES = [
  'Restaurant & Food',
  'Healthcare & Medical',
  'Legal Services',
  'Real Estate',
  'Technology & Software',
  'Education & Training',
  'Fitness & Wellness',
  'Beauty & Salon',
  'Automotive',
  'Finance & Accounting',
  'Marketing & Advertising',
  'Retail & E-commerce',
  'Construction & Contracting',
  'Photography & Creative',
  'Consulting',
  'Home Services',
  'Travel & Hospitality',
  'Non-Profit',
  'Other',
];

const TONES = [
  { value: 'professional', label: 'Professional', desc: 'Formal, trustworthy, corporate' },
  { value: 'friendly', label: 'Friendly', desc: 'Warm, approachable, conversational' },
  { value: 'luxury', label: 'Luxury', desc: 'Elegant, premium, sophisticated' },
  { value: 'playful', label: 'Playful', desc: 'Fun, energetic, creative' },
  { value: 'minimal', label: 'Minimal', desc: 'Clean, simple, direct' },
  { value: 'bold', label: 'Bold', desc: 'Strong, confident, assertive' },
];

export default function GeneratorPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [services, setServices] = useState<string[]>(['']);
  const [targetAudience, setTargetAudience] = useState('');
  const [toneStyle, setToneStyle] = useState('professional');

  const addService = () => setServices([...services, '']);
  const removeService = (idx: number) => setServices(services.filter((_, i) => i !== idx));
  const updateService = (idx: number, val: string) => {
    const updated = [...services];
    updated[idx] = val;
    setServices(updated);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const filteredServices = services.filter((s) => s.trim() !== '');

      const project = await projectApi.create({
        businessName,
        industry,
        services: filteredServices,
        targetAudience,
        toneStyle,
      });

      navigate(`/editor/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <nav className="border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">Novasitebuilder</span>
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            AI Website Generator
          </div>
          <h1 className="text-3xl font-bold mb-2">Describe your business</h1>
          <p className="text-gray-400">
            Tell us about your business and AI will generate a complete website for you.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Business Name</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="e.g. Sunrise Bakery"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Industry / Category</label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none"
              required
            >
              <option value="">Select an industry</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Services</label>
            <div className="space-y-2">
              {services.map((service, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={service}
                    onChange={(e) => updateService(idx, e.target.value)}
                    className="flex-1 px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder={`Service ${idx + 1}`}
                  />
                  {services.length > 1 && (
                    <button type="button" onClick={() => removeService(idx)} className="p-2 text-gray-500 hover:text-red-400 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={addService} className="mt-2 flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors">
              <Plus className="w-3.5 h-3.5" />
              Add service
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Target Audience</label>
            <textarea
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              rows={3}
              placeholder="e.g. Young professionals aged 25-40 looking for healthy meal options"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Tone & Style</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {TONES.map((tone) => (
                <button
                  key={tone.value}
                  type="button"
                  onClick={() => setToneStyle(tone.value)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    toneStyle === tone.value
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
                  }`}
                >
                  <span className="block text-sm font-medium">{tone.label}</span>
                  <span className="block text-xs text-gray-500 mt-0.5">{tone.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-semibold transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating with AI...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Website
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
