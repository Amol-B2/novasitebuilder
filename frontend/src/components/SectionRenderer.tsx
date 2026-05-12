import type { ProjectSection, ThemeConfig, SectionContent, HeroContent, AboutContent, ServicesContent, FAQContent, CTAContent, TestimonialsContent, ContactContent, SEOContent } from '../lib/types';
import HeroSection from './sections/HeroSection';
import AboutSection from './sections/AboutSection';
import ServicesSection from './sections/ServicesSection';
import FAQSection from './sections/FAQSection';
import CTASection from './sections/CTASection';
import TestimonialsSection from './sections/TestimonialsSection';
import ContactSection from './sections/ContactSection';
import SEOSection from './sections/SEOSection';

interface Props {
  section: ProjectSection;
  theme: ThemeConfig;
  isEditing?: boolean;
  onContentChange?: (content: SectionContent) => void;
}

export default function SectionRenderer({ section, theme, isEditing, onContentChange }: Props) {
  const { section_type, content } = section;

  switch (section_type) {
    case 'hero':
      return (
        <HeroSection
          content={content as HeroContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: HeroContent) => void) | undefined}
        />
      );
    case 'about':
      return (
        <AboutSection
          content={content as AboutContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: AboutContent) => void) | undefined}
        />
      );
    case 'services':
      return (
        <ServicesSection
          content={content as ServicesContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: ServicesContent) => void) | undefined}
        />
      );
    case 'faq':
      return (
        <FAQSection
          content={content as FAQContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: FAQContent) => void) | undefined}
        />
      );
    case 'cta':
      return (
        <CTASection
          content={content as CTAContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: CTAContent) => void) | undefined}
        />
      );
    case 'testimonials':
      return (
        <TestimonialsSection
          content={content as TestimonialsContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: TestimonialsContent) => void) | undefined}
        />
      );
    case 'contact':
      return (
        <ContactSection
          content={content as ContactContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: ContactContent) => void) | undefined}
        />
      );
    case 'seo':
      return (
        <SEOSection
          content={content as SEOContent}
          theme={theme}
          isEditing={isEditing}
          onContentChange={onContentChange as ((c: SEOContent) => void) | undefined}
        />
      );
    default:
      return (
        <div className="p-8 text-center text-gray-500">
          Unknown section type: {section_type}
        </div>
      );
  }
}
