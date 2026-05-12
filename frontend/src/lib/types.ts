export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  business_name: string;
  industry: string;
  services: string[];
  target_audience: string;
  tone_style: string;
  status: 'draft' | 'generated' | 'published';
  theme: ThemeConfig;
  created_at: string;
  updated_at: string;
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  borderRadius: string;
}

export type SectionType = 'hero' | 'about' | 'services' | 'faq' | 'cta' | 'testimonials' | 'contact' | 'seo' | 'custom';

export interface ProjectSection {
  id: string;
  project_id: string;
  section_type: SectionType;
  section_order: number;
  content: SectionContent;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  cta_text: string;
  cta_link: string;
  background_image: string;
  overlay_opacity: number;
  logo_url?: string;
}

export interface AboutContent {
  title: string;
  description: string;
  mission_statement: string;
  image: string;
}

export interface ServicesContent {
  title: string;
  subtitle: string;
  services: ServiceItem[];
}

export interface ServiceItem {
  name: string;
  description: string;
  icon: string;
  image: string;
}

export interface FAQContent {
  title: string;
  subtitle: string;
  faqs: FAQItem[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface CTAContent {
  headline: string;
  description: string;
  button_text: string;
  button_link: string;
  background_image: string;
}

export interface TestimonialsContent {
  title: string;
  subtitle: string;
  testimonials: TestimonialItem[];
}

export interface TestimonialItem {
  name: string;
  role: string;
  company: string;
  quote: string;
  avatar: string;
  rating: number;
}

export interface ContactContent {
  title: string;
  subtitle: string;
  email: string;
  phone: string;
  address: string;
  business_hours: string;
}

export interface SEOContent {
  meta_title: string;
  meta_description: string;
  keywords: string[];
  og_title: string;
  og_description: string;
}

export type SectionContent =
  | HeroContent
  | AboutContent
  | ServicesContent
  | FAQContent
  | CTAContent
  | TestimonialsContent
  | ContactContent
  | SEOContent
  | Record<string, unknown>;

export interface GeneratedImage {
  id: string;
  project_id: string;
  section_id: string | null;
  prompt: string;
  image_url: string;
  image_type: string;
  created_at: string;
}

export interface BusinessInput {
  business_name: string;
  industry: string;
  services: string[];
  target_audience: string;
  tone_style: string;
}
