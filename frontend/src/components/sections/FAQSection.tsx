import { useState } from 'react';
import type { FAQContent, ThemeConfig } from '../../lib/types';
import { ChevronDown } from 'lucide-react';

interface Props {
  content: FAQContent;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: FAQContent) => void;
}

export default function FAQSection({ content, theme, isEditing, onContentChange }: Props) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const updateField = (field: string, value: string) => {
    if (onContentChange) onContentChange({ ...content, [field]: value });
  };

  const updateFAQ = (idx: number, field: string, value: string) => {
    if (!onContentChange) return;
    const faqs = content.faqs.map((f, i) => (i === idx ? { ...f, [field]: value } : f));
    onContentChange({ ...content, faqs });
  };

  const addFAQ = () => {
    if (!onContentChange) return;
    onContentChange({ ...content, faqs: [...content.faqs, { question: 'New Question', answer: 'New Answer' }] });
  };

  const removeFAQ = (idx: number) => {
    if (!onContentChange) return;
    onContentChange({ ...content, faqs: content.faqs.filter((_, i) => i !== idx) });
  };

  return (
    <section className="py-20 px-6" style={{ backgroundColor: theme.backgroundColor }}>
      <div className="max-w-3xl mx-auto">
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

        <div className="space-y-3">
          {content.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="border rounded-xl overflow-hidden"
              style={{ borderColor: `${theme.primaryColor}20`, borderRadius: `${theme.borderRadius}px` }}
            >
              {isEditing ? (
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      value={faq.question}
                      onChange={(e) => updateFAQ(idx, 'question', e.target.value)}
                      className="flex-1 font-semibold bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400"
                      style={{ color: theme.textColor }}
                    />
                    <button
                      onClick={() => removeFAQ(idx)}
                      className="text-red-400 hover:text-red-300 text-sm px-2"
                    >
                      Remove
                    </button>
                  </div>
                  <textarea
                    value={faq.answer}
                    onChange={(e) => updateFAQ(idx, 'answer', e.target.value)}
                    className="w-full text-sm bg-transparent border-2 border-dashed border-gray-300 rounded p-1 focus:outline-none focus:border-blue-400 resize-none"
                    style={{ color: theme.textColor, opacity: 0.7 }}
                    rows={2}
                  />
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-4 text-left font-semibold transition-colors hover:bg-gray-50"
                    style={{ color: theme.textColor }}
                  >
                    {faq.question}
                    <ChevronDown
                      className={`w-5 h-5 transition-transform ${openIdx === idx ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openIdx === idx && (
                    <div className="px-4 pb-4 text-sm leading-relaxed" style={{ color: theme.textColor, opacity: 0.7 }}>
                      {faq.answer}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        {isEditing && (
          <button
            onClick={addFAQ}
            className="mt-4 w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:text-gray-400 hover:border-gray-400 transition-colors"
            style={{ borderRadius: `${theme.borderRadius}px` }}
          >
            + Add FAQ
          </button>
        )}
      </div>
    </section>
  );
}
