import { CopyTemplate } from '../types';

export const COPY_TEMPLATES: CopyTemplate[] = [
  {
    id: 'social-caption',
    title: 'Social Media Caption',
    category: 'marketing',
    description: 'Engaging, hook-driven social captions with strategic hashtags and clear call-to-actions.',
    iconName: 'Share2',
    defaultPrompt: 'An inspiring Instagram post introducing our luxury artisanal espresso roast, highlighting sustainable single-origin beans and morning ritual moments.',
    placeholder: 'Describe your product/service, main message, or offer...',
    suggestedAudience: 'Coffee enthusiasts, lifestyle creators, urban professionals',
    exampleOutput: 'Elevate your morning ritual. ☕✨ Hand-harvested from high-altitude volcanic soils, our Reserve Dark Roast carries notes of dark chocolate and roasted cardamom.'
  },
  {
    id: 'blog-post',
    title: 'Blog Article Draft',
    category: 'content',
    description: 'Structured long-form article with compelling headers, clear narrative flow, and reader takeaways.',
    iconName: 'FileText',
    defaultPrompt: 'A 500-word guide on "The Art of Slow Living in a Fast-Paced World" focusing on intentional habits, mindful writing, and workspace curation.',
    placeholder: 'Enter article topic, key arguments, or target message...',
    suggestedAudience: 'Mindfulness practitioners, creative professionals, design enthusiasts',
    exampleOutput: 'In an era defined by constant notifications, intentional slowness isn\'t a luxury—it is a cognitive necessity...'
  },
  {
    id: 'email-campaign',
    title: 'Sales & Welcome Email',
    category: 'sales',
    description: 'High-converting email copy featuring magnetic subject lines and persuasive storytelling.',
    iconName: 'Mail',
    defaultPrompt: 'A warm welcome email for new subscribers joining our InkBot writing club, offering a complimentary copywriting guide.',
    placeholder: 'What is the goal of this email? (e.g. welcome, product launch, flash offer)',
    suggestedAudience: 'New subscribers, prospective clients',
    exampleOutput: 'Subject: Welcome home to thoughtful creation 🖋️\n\nDear Artisan,\nThank you for stepping inside InkBot Studio...'
  },
  {
    id: 'hero-copy',
    title: 'Landing Page Hero Copy',
    category: 'website',
    description: 'High-impact headline, subheadline, and primary Call to Action (CTA) for modern websites.',
    iconName: 'Layout',
    defaultPrompt: 'Hero section for a boutique interior design studio specializing in minimalist Scandinavian warmth.',
    placeholder: 'Describe the brand, core benefit, and desired action...',
    suggestedAudience: 'Homeowners, architects, interior luxury buyers',
    exampleOutput: 'Headline: Crafting Spaces that Breathe.\nSubhead: Tailored interior architecture blending organic warmth with timeless Scandinavian calm.'
  },
  {
    id: 'product-desc',
    title: 'E-Commerce Product Description',
    category: 'ecommerce',
    description: 'Sensory-rich, feature-to-benefit product descriptions designed to elevate brand perception.',
    iconName: 'ShoppingBag',
    defaultPrompt: 'A premium leather notebook made with full-grain Italian leather and cream fountain-pen-friendly paper.',
    placeholder: 'Specify materials, craftsmanship, unique selling points...',
    suggestedAudience: 'Journalers, executives, fountain pen lovers',
    exampleOutput: 'Hand-stitched in Tuscany from vegetable-tanned full-grain leather, this journal ages with elegance...'
  },
  {
    id: 'ad-copy',
    title: 'High-Converting Ad Copy',
    category: 'marketing',
    description: 'Punchy ad text optimized for Meta, Google Search, or LinkedIn sponsored posts.',
    iconName: 'Megaphone',
    defaultPrompt: 'A Google Search ad for a 1-on-1 executive storytelling and public speaking workshop.',
    placeholder: 'Offer details, main value prop, target pain point...',
    suggestedAudience: 'Founders, VP-level leaders, keynote speakers',
    exampleOutput: 'Command Every Room. Master executive presence and story framing with personalized 1-on-1 coaching.'
  },
  {
    id: 'origin-story',
    title: 'Brand Origin Story',
    category: 'creative',
    description: 'Authentic narrative framing your brand mission, inspiration, and core human ethos.',
    iconName: 'Feather',
    defaultPrompt: 'How InkBot was envisioned in a quiet seaside café to bring warmth and artisan craftsmanship back into AI technology.',
    placeholder: 'Share your background story, pivotal moment, or brand vision...',
    suggestedAudience: 'Brand admirers, investors, press',
    exampleOutput: 'It began over a steaming cup of Ethiopian roast, surrounded by handwritten notes and quiet rain...'
  },
  {
    id: 'newsletter-brief',
    title: 'Weekly Newsletter Brief',
    category: 'content',
    description: 'Curated weekly newsletter breakdown with headline, commentary, and action points.',
    iconName: 'Newspaper',
    defaultPrompt: 'A weekly newsletter issue on "3 Micro-Habits for Creative Clarity Before 9 AM".',
    placeholder: 'Main topic, 3 bullet highlights, closing thought...',
    suggestedAudience: 'Subscribers seeking weekly inspiration and productivity tips',
    exampleOutput: 'Issue #42: The 20-Minute Silent Start. Why morning quietude transforms creative endurance.'
  }
];
