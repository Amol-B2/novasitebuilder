import type { CTAContent, ThemeConfig } from '../../lib/types';

interface Props {
  content: CTAContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: CTAContent) => void;
}

export default function CTASection({ content, theme, isEditing, onContentChange }: Props) {
  const update = (field: keyof CTAContent, value: string) => {
    if (onContentChange) onContentChange({ ...content, [field]: value });
  };

  return (
    <section className="relative py-20 px-6 overflow-hidden" style={{ backgroundColor: theme.primaryColor }}>
      {content.background_image && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${content.background_image})` }}
        />
      )}
      <div className="relative z-10 max-w-3xl mx-auto text-center">
        {isEditing ? (
          <>
            <textarea
              value={content.headline}
              onChange={(e) => update('headline', e.target.value)}
              className="w-full text-3xl font-bold text-white text-center bg-transparent border-2 border-dashed border-white/30 rounded-lg p-2 focus:outline-none focus:border-white/60 resize-none"
              rows={2}
            />
            <textarea
              value={content.description}
              onChange={(e) => update('description', e.target.value)}
              className="w-full mt-4 text-lg text-white/90 text-center bg-transparent border-2 border-dashed border-white/20 rounded-lg p-2 focus:outline-none focus:border-white/40 resize-none"
              rows={2}
            />
            <input
              value={content.button_text}
              onChange={(e) => update('button_text', e.target.value)}
              className="mt-8 px-8 py-3 rounded-lg text-lg font-semibold text-center bg-transparent border-2 border-dashed border-white/30 text-white focus:outline-none focus:border-white/60"
              style={{ backgroundColor: theme.accentColor }}
            />
          </>
        ) : (
          <>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">{content.headline}</h2>
            <p className="text-lg text-white/90 mb-8 leading-relaxed">{content.description}</p>
            <a
              href={content.button_link || '#'}
              className="inline-block px-8 py-3 rounded-lg text-lg font-semibold text-white transition-transform hover:scale-105"
              style={{ backgroundColor: theme.accentColor }}
            >
              {content.button_text}
            </a>
          </>
        )}
      </div>
    </section>
  );
}
