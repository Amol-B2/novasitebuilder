import type { SEOContent, ThemeConfig } from '../../lib/types';

interface Props {
  content: SEOContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: SEOContent) => void;
}

export default function SEOSection({ content, theme, isEditing, onContentChange }: Props) {
  const update = (field: keyof SEOContent, value: string | string[]) => {
    if (onContentChange) onContentChange({ ...content, [field]: value });
  };

  return (
    <section className="py-12 px-6 border-t" style={{ backgroundColor: `${theme.primaryColor}05`, borderColor: `${theme.primaryColor}15` }}>
      <div className="max-w-4xl mx-auto">
        <h3 className="text-lg font-semibold mb-6" style={{ color: theme.textColor }}>
          SEO Settings
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1" style={{ color: theme.primaryColor }}>
              Meta Title
            </label>
            {isEditing ? (
              <input
                value={content.meta_title}
                onChange={(e) => update('meta_title', e.target.value)}
                className="w-full text-sm bg-white border border-gray-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-sm" style={{ color: theme.textColor }}>{content.meta_title}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1" style={{ color: theme.primaryColor }}>
              Meta Description
            </label>
            {isEditing ? (
              <textarea
                value={content.meta_description}
                onChange={(e) => update('meta_description', e.target.value)}
                className="w-full text-sm bg-white border border-gray-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={2}
              />
            ) : (
              <p className="text-sm" style={{ color: theme.textColor, opacity: 0.8 }}>{content.meta_description}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1" style={{ color: theme.primaryColor }}>
              Keywords
            </label>
            {isEditing ? (
              <input
                value={content.keywords.join(', ')}
                onChange={(e) => update('keywords', e.target.value.split(',').map((k) => k.trim()))}
                className="w-full text-sm bg-white border border-gray-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {content.keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 text-xs rounded-full"
                    style={{ backgroundColor: `${theme.primaryColor}15`, color: theme.primaryColor }}
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
