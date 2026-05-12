import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { Sparkles, Globe, Palette, Zap, ArrowRight, LayoutGrid as Layout, Wand2, Save } from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-gray-800/50 backdrop-blur-xl bg-gray-950/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">Novasitebuilder</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link
                to="/dashboard"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/auth" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link
                  to="/auth"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-gray-950 to-gray-950" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Website Builder
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            Build stunning websites
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              with AI in minutes
            </span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Enter your business details and let AI generate a complete, professional website with content,
            images, and SEO -- all editable and customizable.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-base font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25"
            >
              Start Building Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="#features"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-gray-800 hover:bg-gray-700 rounded-xl text-base font-medium transition-colors border border-gray-700"
            >
              See Features
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 border-t border-gray-800/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything you need to launch</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              From AI content generation to live editing, Novasitebuilder gives you the full toolkit.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Wand2,
                title: 'AI Content Generation',
                desc: 'Generate hero sections, about pages, services, FAQs, testimonials, and SEO content from your business details.',
              },
              {
                icon: Palette,
                title: 'Theme Customization',
                desc: 'AI-generated color palettes and typography. Customize every aspect of your site\'s look and feel.',
              },
              {
                icon: Layout,
                title: 'Visual Editor',
                desc: 'Edit text, sections, and layout components directly. Reorder, hide, or regenerate any section.',
              },
              {
                icon: Globe,
                title: 'Live Preview',
                desc: 'See changes in real-time as you edit. Preview on desktop and mobile viewports.',
              },
              {
                icon: Save,
                title: 'Project Saving',
                desc: 'Save your work and come back anytime. All projects are stored securely in the cloud.',
              },
              {
                icon: Zap,
                title: 'AI Image Generation',
                desc: 'Generate hero banners, service images, and logos tailored to your business.',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="p-6 bg-gray-900/50 border border-gray-800 rounded-2xl hover:border-gray-700 transition-colors group"
              >
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
                  <feature.icon className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-gray-800/50">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to build your website?</h2>
          <p className="text-gray-400 text-lg mb-8">
            Join thousands of businesses using AI to create professional websites.
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl text-lg font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800/50 py-8">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-400 rounded flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span>Novasitebuilder</span>
          </div>
          <span>AI-powered website builder</span>
        </div>
      </footer>
    </div>
  );
}
