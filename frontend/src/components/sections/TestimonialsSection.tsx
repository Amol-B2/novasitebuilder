import type { TestimonialsContent, ThemeConfig } from '../../lib/types';
import { Star } from 'lucide-react';

interface Props {
  content: TestimonialsContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: TestimonialsContent) => void;
}

export default function TestimonialsSection({ content, theme, isEditing, onContentChange }: Props) {
  const updateField = (field: string, value: string) => {
    if (onContentChange) onContentChange({ ...content, [field]: value });
  };

  const updateTestimonial = (idx: number, field: string, value: string | number) => {
    if (!onContentChange) return;
    const testimonials = content.testimonials.map((t, i) => (i === idx ? { ...t, [field]: value } : t));
    onContentChange({ ...content, testimonials });
  };

  return (
    <section className="py-20 px-6" style={{ backgroundColor: `${theme.primaryColor}05` }}>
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
              <h2 className="text-3xl font-bold mb-3" style={{ color: theme.textColor }}>{content.title}</h2>
              <p className="text-lg" style={{ color: theme.textColor, opacity: 0.7 }}>{content.subtitle}</p>
            </>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.testimonials.map((testimonial, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border"
              style={{
                backgroundColor: theme.backgroundColor,
                borderColor: `${theme.primaryColor}15`,
                borderRadius: `${theme.borderRadius}px`,
              }}
            >
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              {isEditing ? (
                <>
                  <textarea
                    value={testimonial.quote}
                    onChange={(e) => updateTestimonial(idx, 'quote', e.target.value)}
                    className="w-full text-sm italic bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400 resize-none"
                    style={{ color: theme.textColor, opacity: 0.8 }}
                    rows={3}
                  />
                  <div className="mt-3 space-y-1">
                    <input
                      value={testimonial.name}
                      onChange={(e) => updateTestimonial(idx, 'name', e.target.value)}
                      className="w-full font-semibold text-sm bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400"
                      style={{ color: theme.textColor }}
                    />
                    <input
                      value={`${testimonial.role}, ${testimonial.company}`}
                      onChange={(e) => {
                        const parts = e.target.value.split(', ');
                        updateTestimonial(idx, 'role', parts[0] || '');
                        updateTestimonial(idx, 'company', parts.slice(1).join(', ') || '');
                      }}
                      className="w-full text-xs bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400"
                      style={{ color: theme.textColor, opacity: 0.6 }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm italic leading-relaxed mb-4" style={{ color: theme.textColor, opacity: 0.8 }}>
                    "{testimonial.quote}"
                  </p>
                  <div className="flex items-center gap-3">
                    {testimonial.avatar && (
                      <img
                        src={testimonial.avatar}
                        alt={testimonial.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-sm" style={{ color: theme.textColor }}>{testimonial.name}</p>
                      <p className="text-xs" style={{ color: theme.textColor, opacity: 0.6 }}>
                        {testimonial.role}, {testimonial.company}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
