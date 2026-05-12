import type { AboutContent, ThemeConfig } from '../../lib/types';

interface Props {
  content: AboutContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: AboutContent) => void;
}

export default function AboutSection({ content, theme, isEditing, onContentChange }: Props) {
  const update = (field: keyof AboutContent, value: string) => {
    if (onContentChange) onContentChange({ ...content, [field]: value });
  };

  return (
    <section className="py-20 px-6" style={{ backgroundColor: theme.backgroundColor }}>
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <div>
          {isEditing ? (
            <>
              <input
                value={content.title}
                onChange={(e) => update('title', e.target.value)}
                className="w-full text-3xl font-bold bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-2 focus:outline-none focus:border-blue-400"
                style={{ color: theme.textColor }}
              />
              <textarea
                value={content.description}
                onChange={(e) => update('description', e.target.value)}
                className="w-full mt-4 bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-2 focus:outline-none focus:border-blue-400 resize-none leading-relaxed"
                style={{ color: theme.textColor }}
                rows={5}
              />
              <textarea
                value={content.mission_statement}
                onChange={(e) => update('mission_statement', e.target.value)}
                className="w-full mt-4 bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-2 focus:outline-none focus:border-blue-400 resize-none italic"
                style={{ color: theme.primaryColor }}
                rows={2}
              />
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold mb-6" style={{ color: theme.textColor }}>
                {content.title}
              </h2>
              <p className="text-lg leading-relaxed mb-6" style={{ color: theme.textColor, opacity: 0.8 }}>
                {content.description}
              </p>
              <blockquote
                className="text-lg italic font-medium border-l-4 pl-4"
                style={{ color: theme.primaryColor, borderColor: theme.primaryColor }}
              >
                {content.mission_statement}
              </blockquote>
            </>
          )}
        </div>
        <div className="relative">
          {content.image && (
            <img
              src={content.image}
              alt={content.title}
              className="rounded-2xl shadow-xl w-full h-80 object-cover"
              style={{ borderRadius: `${theme.borderRadius}px` }}
            />
          )}
        </div>
      </div>
    </section>
  );
}
