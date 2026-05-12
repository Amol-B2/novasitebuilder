import type { ServicesContent, ThemeConfig } from '../../lib/types';

interface Props {
  content: ServicesContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: ServicesContent) => void;
}

export default function ServicesSection({ content, theme, isEditing, onContentChange }: Props) {
  const updateService = (idx: number, field: string, value: string) => {
    if (!onContentChange) return;
    const updated = { ...content, services: content.services.map((s, i) => (i === idx ? { ...s, [field]: value } : s)) };
    onContentChange(updated);
  };

  const updateField = (field: keyof ServicesContent, value: string) => {
    if (onContentChange) onContentChange({ ...content, [field]: value });
  };

  return (
    <section className="py-20 px-6" style={{ backgroundColor: `${theme.primaryColor}08` }}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          {isEditing ? (
            <>
              <input
                value={content.title}
                onChange={(e) => updateField('title', e.target.value)}
                className="w-full text-3xl font-bold text-center bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-2 focus:outline-none focus:border-blue-400"
                style={{ color: theme.textColor }}
              />
              <input
                value={content.subtitle}
                onChange={(e) => updateField('subtitle', e.target.value)}
                className="w-full mt-3 text-lg text-center bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-2 focus:outline-none focus:border-blue-400"
                style={{ color: theme.textColor, opacity: 0.7 }}
              />
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold mb-3" style={{ color: theme.textColor }}>
                {content.title}
              </h2>
              <p className="text-lg" style={{ color: theme.textColor, opacity: 0.7 }}>
                {content.subtitle}
              </p>
            </>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.services.map((service, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl shadow-sm border transition-all hover:shadow-md"
              style={{
                backgroundColor: theme.backgroundColor,
                borderColor: `${theme.primaryColor}20`,
                borderRadius: `${theme.borderRadius}px`,
              }}
            >
              {service.image ? (
                <img
                  src={service.image}
                  alt={service.name}
                  className="w-full h-36 object-cover mb-4"
                  style={{ borderRadius: `${theme.borderRadius}px` }}
                />
              ) : (
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${theme.primaryColor}15` }}
                >
                  <span style={{ color: theme.primaryColor }} className="text-xl font-bold">
                    {service.name.charAt(0)}
                  </span>
                </div>
              )}
              {isEditing ? (
                <>
                  <input
                    value={service.name}
                    onChange={(e) => updateService(idx, 'name', e.target.value)}
                    className="w-full font-semibold text-lg bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400"
                    style={{ color: theme.textColor }}
                  />
                  <textarea
                    value={service.description}
                    onChange={(e) => updateService(idx, 'description', e.target.value)}
                    className="w-full mt-2 text-sm bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400 resize-none"
                    style={{ color: theme.textColor, opacity: 0.7 }}
                    rows={3}
                  />
                </>
              ) : (
                <>
                  <h3 className="font-semibold text-lg mb-2" style={{ color: theme.textColor }}>
                    {service.name}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: theme.textColor, opacity: 0.7 }}>
                    {service.description}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
