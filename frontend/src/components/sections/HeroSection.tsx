import type { HeroContent, ThemeConfig } from '../../lib/types';

interface Props {
  content: HeroContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: HeroContent) => void;
}

export default function HeroSection({ content, theme, isEditing, onContentChange }: Props) {
  const update = (field: keyof HeroContent, value: string | number) => {
    if (onContentChange) {
      onContentChange({ ...content, [field]: value });
    }
  };

  return (
    <section
      className="relative min-h-[500px] flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: theme.primaryColor }}
    >
      {content.background_image && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${content.background_image})` }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: `rgba(0,0,0,${(content.overlay_opacity || 50) / 100})`,
        }}
      />
      <div className="relative z-10 text-center px-6 py-20 max-w-4xl mx-auto">
        {content.logo_url && (
          <img
            src={content.logo_url}
            alt=""
            className="w-20 h-20 object-contain rounded-2xl mx-auto mb-6 bg-white/90 p-2 shadow-lg"
          />
        )}
        {isEditing ? (
          <>
            <textarea
              value={content.headline}
              onChange={(e) => update('headline', e.target.value)}
              className="w-full text-4xl sm:text-5xl lg:text-6xl font-bold text-white text-center bg-transparent border-2 border-dashed border-white/30 rounded-lg p-2 focus:outline-none focus:border-white/60 resize-none"
              rows={2}
            />
            <textarea
              value={content.subheadline}
              onChange={(e) => update('subheadline', e.target.value)}
              className="w-full text-lg sm:text-xl text-white/90 text-center bg-transparent border-2 border-dashed border-white/20 rounded-lg p-2 mt-4 focus:outline-none focus:border-white/40 resize-none"
              rows={3}
            />
            <input
              value={content.cta_text}
              onChange={(e) => update('cta_text', e.target.value)}
              className="mt-8 px-8 py-3 rounded-lg text-lg font-semibold text-center bg-transparent border-2 border-dashed border-white/30 text-white focus:outline-none focus:border-white/60"
              style={{ backgroundColor: theme.accentColor }}
            />
          </>
        ) : (
          <>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {content.headline}
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              {content.subheadline}
            </p>
            <a
              href={content.cta_link || '#'}
              className="inline-block px-8 py-3 rounded-lg text-lg font-semibold text-white transition-transform hover:scale-105"
              style={{ backgroundColor: theme.accentColor }}
            >
              {content.cta_text}
            </a>
          </>
        )}
      </div>
    </section>
  );
}
