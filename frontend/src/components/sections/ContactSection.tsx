import type { ContactContent, ThemeConfig } from '../../lib/types';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

interface Props {
  content: ContactContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: ContactContent) => void;
}

export default function ContactSection({ content, theme, isEditing, onContentChange }: Props) {
  const update = (field: keyof ContactContent, value: string) => {
    if (onContentChange) onContentChange({ ...content, [field]: value });
  };

  const contactItems = [
    { icon: Mail, label: 'Email', value: content.email, field: 'email' as const },
    { icon: Phone, label: 'Phone', value: content.phone, field: 'phone' as const },
    { icon: MapPin, label: 'Address', value: content.address, field: 'address' as const },
    { icon: Clock, label: 'Hours', value: content.business_hours, field: 'business_hours' as const },
  ];

  return (
    <section className="py-20 px-6" style={{ backgroundColor: theme.backgroundColor }}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          {isEditing ? (
            <>
              <input
                value={content.title}
                onChange={(e) => update('title', e.target.value)}
                className="w-full text-3xl font-bold text-center bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-2 focus:outline-none focus:border-blue-400"
                style={{ color: theme.textColor }}
              />
              <input
                value={content.subtitle}
                onChange={(e) => update('subtitle', e.target.value)}
                className="w-full mt-3 text-lg text-center bg-transparent border-2 border-dashed border-gray-300 rounded-lg p-2 focus:outline-none focus:border-blue-400"
                style={{ color: theme.textColor, opacity: 0.7 }}
              />
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold mb-3" style={{ color: theme.textColor }}>{content.title}</h2>
              <p className="text-lg" style={{ color: theme.textColor, opacity: 0.7 }}>{content.subtitle}</p>
            </>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {contactItems.map((item) => (
            <div
              key={item.field}
              className="flex items-start gap-4 p-5 rounded-xl border"
              style={{
                borderColor: `${theme.primaryColor}15`,
                borderRadius: `${theme.borderRadius}px`,
              }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${theme.primaryColor}15` }}
              >
                <item.icon className="w-5 h-5" style={{ color: theme.primaryColor }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider mb-1" style={{ color: theme.primaryColor }}>
                  {item.label}
                </p>
                {isEditing ? (
                  <input
                    value={item.value}
                    onChange={(e) => update(item.field, e.target.value)}
                    className="w-full text-sm bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400"
                    style={{ color: theme.textColor }}
                  />
                ) : (
                  <p className="text-sm" style={{ color: theme.textColor }}>
                    {item.value}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
